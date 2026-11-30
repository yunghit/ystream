import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createStreamsRouter } from './streams.js';

test('source management requires admin and validates and returns configured sources', async () => {
  const store = { media: [{ id: 'film', streamUrl: 'https://example.com/sample.mp4' }] };
  let writes = 0;
  const app = express();
  app.use(express.json());
  const sourceStore = { async get() { return store.media[0].servers; }, async put(_mediaId, servers) { store.media[0].servers = servers; writes++; } };
  app.use(createStreamsRouter({ getStore: () => store, sourceStore, auth: (req, res, next) => req.headers.authorization === 'Bearer test-admin' ? next() : res.sendStatus(401), adminOnly: (_req, _res, next) => next() }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const send = (body, token = 'Bearer test-admin') => fetch(`${base}/api/media/film/servers`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: token }, body: JSON.stringify(body) });
  try {
    assert.equal((await send({ servers: [] }, '')).status, 401);
    assert.equal((await fetch(`${base}/api/media/film/servers`)).status, 401);
    assert.equal((await send({ servers: [{ id: 'a', serverName: 'Test', url: 'http://example.com/a.mp4' }] })).status, 400);
    assert.equal((await send({ servers: [{ id: 'a', serverName: 'Test', url: 'https://example.com/a.m3u8', referer: 'http://example.com' }] })).status, 400);
    assert.equal((await send({ servers: [{ id: 'a', serverName: 'Test', url: 'https://example.com/a.m3u8', skipTimes: { introStart: 20 } }] })).status, 400);
    assert.equal((await send({ servers: [{ id: 'a', serverName: 'Test', url: 'https://example.com/a.m3u8', skipTimes: { introStart: 30, introEnd: 20 } }] })).status, 400);
    assert.equal((await send({ servers: [{ id: 'a', serverName: 'HD', url: 'https://example.com/a.m3u8?token=1' }] })).status, 200);
    assert.equal(writes, 1);
    const response = await fetch(`${base}/api/media/film/sources`);
    const result = await response.json();
    assert.equal(result.sources[0].isM3u8, true);
    assert.equal(result.sources[0].streamUrl, 'https://example.com/a.m3u8?token=1');
    const adminSources = await fetch(`${base}/api/media/film/servers`, { headers: { Authorization: 'Bearer test-admin' } });
    assert.equal((await adminSources.json()).servers[0].serverName, 'HD');
    assert.equal((await fetch(`${base}/api/media/missing/sources`)).status, 404);
    assert.equal((await send({ servers: [] })).status, 200);
    assert.deepEqual((await (await fetch(`${base}/api/media/film/sources`)).json()).sources, []);
    assert.equal((await send({ servers: [{ id: 'a', serverName: 'Live', url: 'https://example.com/live.m3u8', mode: 'live', skipTimes: { introStart: 10, introEnd: 30 } }] })).status, 200);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
