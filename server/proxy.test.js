import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { allowedUrl, createProxyRouter, isPublicAddress } from './proxy.js';

test('proxy accepts only exact allowlisted HTTPS hosts and public IP addresses', () => {
  const hosts = new Set(['video.example.com']);
  assert.equal(allowedUrl('https://video.example.com/file.m3u8', hosts), true);
  for (const url of ['http://video.example.com/a', 'https://video.example.com.evil.test/a', 'https://user:pass@video.example.com/a', 'https://video.example.com:8443/a', 'https://video.example.com/a#fragment']) assert.equal(allowedUrl(url, hosts), false);
  for (const address of ['127.0.0.1', '10.0.0.1', '169.254.169.254', '::1', '::ffff:127.0.0.1', 'not-an-ip']) assert.equal(isPublicAddress(address), false);
  assert.equal(isPublicAddress('8.8.8.8'), true);
});

test('proxy rejects unconfigured sources and targets before fetching', async () => {
  const app = express();
  app.use(createProxyRouter({ getStore: () => ({ media: [{ id: 'movie' }] }), sourceStore: { async get() { return [{ id: 'one', url: 'https://video.example.com/stream.m3u8' }]; } }, hosts: 'video.example.com' }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/proxy`;
  try {
    assert.equal((await fetch(`${base}?mediaId=movie&sourceId=missing`)).status, 404);
    assert.equal((await fetch(`${base}?mediaId=movie&sourceId=one&url=${encodeURIComponent('https://127.0.0.1/secret')}`)).status, 400);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
