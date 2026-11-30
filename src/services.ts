import type { MediaItem } from './data';

type TmdbResult = { id: number; title?: string; name?: string; release_date?: string; first_air_date?: string; vote_average: number; overview: string; poster_path?: string; media_type?: 'movie' | 'tv' };
export type ProviderStatus = { tmdb: boolean; anilist: boolean; jikan: boolean; backend: boolean; socket: boolean };

const tmdbKey = import.meta.env.VITE_TMDB_API_KEY;
const posterUrl = (path?: string) => path ? `https://image.tmdb.org/t/p/w780${path}` : 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=80';
export const providerStatus = (): ProviderStatus => ({ tmdb: Boolean(tmdbKey), anilist: import.meta.env.VITE_ANILIST_ENABLED === 'true', jikan: import.meta.env.VITE_JIKAN_ENABLED === 'true', backend: Boolean(import.meta.env.VITE_BACKEND_URL), socket: Boolean(import.meta.env.VITE_SOCKET_URL) });

export async function fetchTmdbTrending(): Promise<MediaItem[]> {
  if (!tmdbKey) return [];
  const response = await fetch(`https://api.themoviedb.org/3/trending/all/day?api_key=${encodeURIComponent(tmdbKey)}`);
  if (!response.ok) throw new Error(`TMDB request failed (${response.status})`);
  const payload = await response.json() as { results: TmdbResult[] };
  return payload.results.slice(0, 16).map(result => ({ id: `tmdb-${result.id}`, title: result.title || result.name || 'Untitled', kind: result.media_type === 'tv' ? 'series' : 'movie', year: Number((result.release_date || result.first_air_date || '').slice(0, 4)) || new Date().getFullYear(), rating: Number(result.vote_average.toFixed(1)), runtime: result.media_type === 'tv' ? 'TV Series' : 'Movie', genres: [], description: result.overview || 'No overview is available from TMDB.', image: posterUrl(result.poster_path) }));
}

export async function anilistSearch(search: string) {
  const response = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query: 'query ($search: String) { Page(perPage: 12) { media(search: $search, type: ANIME) { id title { romaji english } description averageScore episodes coverImage { large } } } }', variables: { search } }) });
  if (!response.ok) throw new Error(`AniList request failed (${response.status})`);
  return response.json();
}

export async function jikanAnimeSearch(search: string) {
  const response = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(search)}&limit=12`);
  if (!response.ok) throw new Error(`Jikan request failed (${response.status})`);
  return response.json();
}

export type AuthorizedStream = { label: string; url: string; headers?: Record<string, string> };
export const validateAuthorizedStream = (source: AuthorizedStream) => { if (!/^https:\/\//i.test(source.url)) throw new Error('Playback URLs must use HTTPS.'); return source; };
