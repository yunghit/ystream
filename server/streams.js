import { Router } from 'express';

function httpsUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return false;
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; } catch { return false; }
}

export function createStreamsRouter({ getStore, sourceStore, auth, adminOnly }) {
  const router = Router();
  router.post('/api/media/:mediaId/servers', auth, adminOnly, async (req, res) => {
    const media = getStore().media.find(item => item.id === req.params.mediaId);
    if (!media) return res.status(404).json({ error: 'Media not found.' });
    const { servers } = req.body || {};
    if (!Array.isArray(servers) || servers.length > 20) return res.status(400).json({ error: 'Provide an array of up to 20 servers.' });
    const ids = new Set();
    for (const server of servers) {
      if (!server || typeof server !== 'object' || typeof server.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(server.id) || ids.has(server.id) || typeof server.serverName !== 'string' || !server.serverName.trim() || server.serverName.length > 100 || !httpsUrl(server.url)) return res.status(400).json({ error: 'Each server needs a unique id, name, and valid HTTPS URL without credentials.' });
      if (server.referer !== undefined && !httpsUrl(server.referer)) return res.status(400).json({ error: 'Referer must be a valid HTTPS URL.' });
      if (server.useProxy !== undefined && typeof server.useProxy !== 'boolean') return res.status(400).json({ error: 'useProxy must be true or false.' });
      if (server.subtitles !== undefined && (!Array.isArray(server.subtitles) || server.subtitles.length > 20 || server.subtitles.some(track => !track || typeof track.label !== 'string' || typeof track.language !== 'string' || !httpsUrl(track.url)))) return res.status(400).json({ error: 'Subtitle tracks require a label, language, and HTTPS URL.' });
      if (server.mode !== undefined && !['sub', 'dub', 'original', 'multi', 'live'].includes(server.mode)) return res.status(400).json({ error: 'Mode must be sub, dub, original, multi, or live.' });
      if (server.quality !== undefined && (typeof server.quality !== 'string' || server.quality.length > 40)) return res.status(400).json({ error: 'Invalid quality label.' });
      if (server.skipTimes !== undefined && (!server.skipTimes || typeof server.skipTimes !== 'object' || Array.isArray(server.skipTimes) || Object.values(server.skipTimes).some(value => typeof value !== 'number' || !Number.isFinite(value) || value < 0))) return res.status(400).json({ error: 'Skip times must be non-negative numbers in seconds.' });
      if (server.skipTimes && (('introStart' in server.skipTimes) !== ('introEnd' in server.skipTimes) || ('introStart' in server.skipTimes && server.skipTimes.introEnd <= server.skipTimes.introStart))) return res.status(400).json({ error: 'Provide both intro times, with the end later than the start.' });
      ids.add(server.id);
    }
    const normalized = servers.map(({ id, serverName, mode, quality, url, referer, useProxy, subtitles, skipTimes }) => ({ id, serverName: serverName.trim(), mode, quality, url, referer, useProxy, subtitles, skipTimes }));
    try { await sourceStore.put(media.id, normalized); } catch { return res.status(503).json({ error: 'Could not save streaming sources.' }); }
    return res.json({ ok: true, count: normalized.length });
  });

  router.get('/api/media/:mediaId/servers', auth, adminOnly, async (req, res) => {
    const media = getStore().media.find(item => item.id === req.params.mediaId);
    if (!media) return res.status(404).json({ error: 'Media not found.' });
    try { const configured = await sourceStore.get(media.id); return res.json({ servers: configured ?? [] }); } catch { return res.status(503).json({ error: 'Could not load streaming sources.' }); }
  });
  router.get('/api/media/:mediaId/sources', async (req, res) => {
    const media = getStore().media.find(item => item.id === req.params.mediaId);
    if (!media) return res.status(404).json({ error: 'Media not found.' });
    let configured;
    try { configured = await sourceStore.get(media.id); } catch { return res.status(503).json({ error: 'Could not load streaming sources.' }); }
    const servers = configured ?? (media.streamUrl ? [{ id: 'original', serverName: media.rights || 'Original', url: media.streamUrl }] : []);
    return res.json({ sources: servers.map(({ referer, ...source }) => ({ ...source, streamUrl: source.useProxy ? `/api/proxy?${new URLSearchParams({ mediaId: media.id, sourceId: source.id })}` : source.url, isM3u8: new URL(source.url).pathname.toLowerCase().endsWith('.m3u8') })) });
  });
  return router;
}
