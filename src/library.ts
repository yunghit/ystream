export type Progress = Record<string, { seconds: number; duration: number; updatedAt: number }>;
const key = (id: string | null, kind: string) => `ystream:${id || 'guest'}:${kind}`;

export function readWatchlist(id: string | null): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key(id, 'watchlist')) || (id ? '[]' : localStorage.getItem('ystream-guest-watchlist') || '[]'));
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch { return []; }
}
export function writeWatchlist(id: string | null, value: string[]) { localStorage.setItem(key(id, 'watchlist'), JSON.stringify(value)); }
export function readProgress(id: string | null): Progress {
  try { const value = JSON.parse(localStorage.getItem(key(id, 'progress')) || '{}'); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; } catch { return {}; }
}
export function writeProgress(id: string | null, mediaId: string, seconds: number, duration: number) {
  if (!Number.isFinite(seconds) || !Number.isFinite(duration) || duration <= 0 || seconds < 1) return;
  const progress = readProgress(id);
  progress[mediaId] = { seconds, duration, updatedAt: Date.now() };
  localStorage.setItem(key(id, 'progress'), JSON.stringify(progress));
}
export function removeProgress(id: string | null, mediaId: string) { const progress = readProgress(id); delete progress[mediaId]; localStorage.setItem(key(id, 'progress'), JSON.stringify(progress)); }
