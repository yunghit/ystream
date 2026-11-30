import { Router } from 'express';
import { lookup } from 'node:dns/promises';
import https from 'node:https';
import ipaddr from 'ipaddr.js';

const MAX_PLAYLIST_BYTES = 1024 * 1024;
const MAX_STREAM_BYTES = 128 * 1024 * 1024;

export function allowedUrl(value, allowedHosts) {
  if (typeof value !== 'string' || value.length > 4096) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && (!url.port || url.port === '443') && !url.hash && allowedHosts.has(url.hostname.toLowerCase());
  } catch { return false; }
}

export function isPublicAddress(address) {
  try { return ipaddr.process(address).range() === 'unicast'; } catch { return false; }
}

export function createProxyRouter({ getStore, sourceStore, hosts = process.env.STREAM_PROXY_HOSTS || '' }) {
  const router = Router();
  const allowedHosts = new Set(hosts.split(',').map(host => host.trim().toLowerCase()).filter(Boolean));
  router.get('/api/proxy', async (req, res) => {
    const mediaId = typeof req.query.mediaId === 'string' ? req.query.mediaId : '';
    const sourceId = typeof req.query.sourceId === 'string' ? req.query.sourceId : '';
    if (!getStore().media.some(item => item.id === mediaId)) return res.status(404).json({ error: 'Media not found.' });
    let sources;
    try { sources = await sourceStore.get(mediaId); } catch { return res.status(503).json({ error: 'Could not load streaming sources.' }); }
    const source = sources?.find(item => item.id === sourceId);
    if (!source || !allowedUrl(source.url, allowedHosts)) return res.status(404).json({ error: 'Configured source not found or proxy host not enabled.' });
    const target = typeof req.query.url === 'string' ? req.query.url : source.url;
    if (!allowedUrl(target, allowedHosts)) return res.status(400).json({ error: 'Target host is not allowed.' });
    const range = req.headers.range;
    if (range && !/^bytes=\d+-\d*$/.test(range)) return res.status(416).end();
    let addresses;
    try { addresses = await lookup(new URL(target).hostname, { all: true, verbatim: true }); } catch { return res.status(502).json({ error: 'Could not resolve source host.' }); }
    if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) return res.status(403).json({ error: 'Source host must resolve only to public addresses.' });
    const chosen = addresses[0];
    const headers = { ...(source.referer ? { Referer: source.referer, Origin: new URL(source.referer).origin } : {}), ...(range ? { Range: range } : {}) };
    const upstream = https.get(target, { headers, lookup: (_hostname, _options, callback) => callback(null, chosen.address, chosen.family), timeout: 15000 }, response => {
      const status = response.statusCode || 502;
      if (status >= 300 && status < 400) { response.resume(); return res.status(502).json({ error: 'Source redirects are not supported.' }); }
      if (status !== 200 && status !== 206) { response.resume(); return res.status(502).json({ error: `Source returned HTTP ${status}.` }); }
      const contentType = String(response.headers['content-type'] || '').toLowerCase();
      const playlist = new URL(target).pathname.toLowerCase().endsWith('.m3u8') || contentType.includes('mpegurl');
      if (playlist) {
        const chunks = []; let size = 0;
        response.on('data', chunk => { size += chunk.length; if (size > MAX_PLAYLIST_BYTES) response.destroy(new Error('Playlist too large')); else chunks.push(chunk); });
        response.on('error', () => { if (!res.headersSent) res.status(502).json({ error: 'Could not read playlist.' }); });
        response.on('end', () => {
          try {
            const proxyUrl = input => { const absolute = new URL(input, target).toString(); if (!allowedUrl(absolute, allowedHosts)) throw new Error('Playlist references a disallowed host'); const query = new URLSearchParams({ mediaId, sourceId, url: absolute }); return `/api/proxy?${query}`; };
            const rewritten = Buffer.concat(chunks).toString('utf8').split(/\r?\n/).map(line => {
              const trimmed = line.trim();
              if (!trimmed) return line;
              if (trimmed.startsWith('#')) return line.replace(/URI="([^"]+)"/g, (_match, uri) => `URI="${proxyUrl(uri)}"`);
              return proxyUrl(trimmed);
            }).join('\n');
            res.set('Content-Type', 'application/vnd.apple.mpegurl').set('Cache-Control', 'no-store').send(rewritten);
          } catch { res.status(502).json({ error: 'Playlist contains an invalid or disallowed URL.' }); }
        });
        return;
      }
      const length = Number(response.headers['content-length']);
      if (Number.isFinite(length) && length > MAX_STREAM_BYTES) { response.resume(); return res.status(502).json({ error: 'Source response exceeds size limit; use byte ranges.' }); }
      res.status(status).set('Cache-Control', 'no-store');
      for (const header of ['content-type', 'content-length', 'content-range', 'accept-ranges']) if (response.headers[header]) res.set(header, String(response.headers[header]));
      let transferred = 0;
      response.on('data', chunk => { transferred += chunk.length; if (transferred > MAX_STREAM_BYTES) { response.destroy(); res.destroy(); } });
      response.on('error', () => res.destroy());
      response.pipe(res);
    });
    upstream.on('timeout', () => upstream.destroy(new Error('Source timed out')));
    upstream.on('error', () => { if (!res.headersSent) res.status(502).json({ error: 'Source request failed.' }); else res.destroy(); });
    res.on('close', () => { if (!res.writableEnded) upstream.destroy(); });
  });
  return router;
}
