import { useEffect, useState, type FormEvent } from 'react';
import { catalog } from './data';
import { getAdminSources, saveAdminSources, type StreamSource } from './api';

const blank = (): StreamSource => ({ id: crypto.randomUUID(), serverName: '', url: '', mode: 'original', quality: '', useProxy: false });
export default function SourceManager({ token }: { token: string }) {
  const [mediaId, setMediaId] = useState(catalog[0].id);
  const [servers, setServers] = useState<StreamSource[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let cancelled = false; setLoading(true); setLoaded(false); setMessage('');
    getAdminSources(mediaId, token).then(result => { if (!cancelled) { setServers(result.servers); setLoaded(true); } }).catch(error => { if (!cancelled) { setServers([]); setMessage(error.message); } }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [mediaId, token]);
  const update = (index: number, changes: Partial<StreamSource>) => setServers(current => current.map((item, position) => position === index ? { ...item, ...changes } : item));
  const setSkip = (index: number, field: 'introStart' | 'introEnd', value: string) => {
    const times = { ...servers[index].skipTimes };
    if (value === '') delete times[field]; else times[field] = Number(value);
    update(index, { skipTimes: Object.keys(times).length ? times : undefined });
  };
  const save = async (event: FormEvent) => {
    event.preventDefault(); if (!loaded) return;
    for (const server of servers) {
      const times = server.skipTimes;
      if (times && ((times.introStart === undefined) !== (times.introEnd === undefined) || (times.introStart !== undefined && times.introEnd <= times.introStart))) { setMessage('Enter both intro times, with the end later than the start.'); return; }
    }
    setLoading(true); setMessage('');
    try { await saveAdminSources(mediaId, token, servers); setMessage('Sources saved.'); } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to save sources.'); } finally { setLoading(false); }
  };
  return <section className="source-manager"><div className="source-heading"><p className="kicker">ADMINISTRATION</p><h1>Streaming sources</h1><p>Manage authorized sources for each title. Sources are tried in the order shown.</p></div><form onSubmit={save}><label>Title<select value={mediaId} onChange={event => setMediaId(event.target.value)}>{catalog.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><p className="source-note">Only titles available in the backend can be configured. Configure approved proxy hosts on Render before enabling proxy playback. Saving an empty source list disables playback for that title.</p>{servers.map((server, index) => <div className="source-card" key={server.id}><div className="source-card-head"><h3>Source {index + 1}</h3><button type="button" onClick={() => setServers(current => current.filter((_, position) => position !== index))}>Remove</button></div><div className="source-fields"><label>Server name<input required maxLength={100} value={server.serverName} onChange={event => update(index, { serverName: event.target.value })} placeholder="Primary" /></label><label>Quality<input maxLength={40} value={server.quality || ''} onChange={event => update(index, { quality: event.target.value })} placeholder="1080p" /></label><label className="wide-field">HTTPS stream URL<input required type="url" value={server.url} onChange={event => update(index, { url: event.target.value })} placeholder="https://your-provider.example/video.m3u8" /></label><label>Audio mode<select value={server.mode || 'original'} onChange={event => update(index, { mode: event.target.value as StreamSource['mode'] })}><option value="original">Original</option><option value="sub">Sub</option><option value="dub">Dub</option><option value="multi">Multi</option><option value="live">Live</option></select></label><label>Provider Referer (optional)<input type="url" value={server.referer || ''} onChange={event => update(index, { referer: event.target.value || undefined })} placeholder="https://provider.example/" /></label><label>Intro starts (seconds)<input type="number" min="0" step="any" value={server.skipTimes?.introStart ?? ''} onChange={event => setSkip(index, 'introStart', event.target.value)} /></label><label>Intro ends (seconds)<input type="number" min="0" step="any" value={server.skipTimes?.introEnd ?? ''} onChange={event => setSkip(index, 'introEnd', event.target.value)} /></label></div><label className="proxy-check"><input type="checkbox" checked={Boolean(server.useProxy)} onChange={event => update(index, { useProxy: event.target.checked })} /> Use restricted proxy for this source</label></div>)}<div className="source-actions"><button type="button" className="secondary" disabled={!loaded} onClick={() => setServers(current => [...current, blank()])}>+ Add source</button><button className="primary" type="submit" disabled={loading || !loaded}>{loading ? 'Please wait…' : 'Save sources'}</button></div>{message && <p className="source-message" role="status">{message}</p>}</form></section>;
}
