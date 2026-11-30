import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { parseM3U } from './data.ts';

test('imports authorized HTTPS channels and skips malformed or insecure URLs', () => {
  const playlist = '#EXTM3U\n#EXTINF:-1 group-title="Sports" tvg-country="ZA",Example\nhttps://example.com/live.m3u8\n#EXTINF:-1,Insecure\nhttp://example.com/live.m3u8\n#EXTINF:-1,Malformed\nnot-a-url';
  const channels = parseM3U(playlist);
  assert.equal(channels.length, 1);
  assert.equal(channels[0].name, 'Example');
  assert.equal(channels[0].group, 'Sports');
  assert.equal(channels[0].country, 'ZA');
  assert.equal(channels[0].url, 'https://example.com/live.m3u8');
});
