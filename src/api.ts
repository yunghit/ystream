const baseUrl = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '');
export type Account = { id: string; email: string; name: string; role: 'admin' | 'viewer' };
type ApiResponse<T> = T & { error?: string };

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  if (!baseUrl) throw new Error('The YStream API is not configured. Set VITE_BACKEND_URL in your hosting environment.');
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
  const body = await response.json() as ApiResponse<T>;
  if (!response.ok) throw new Error(body.error || 'Request failed.');
  return body;
}
export const signIn = (email: string, password: string) => request<{ token: string; user: Account }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
export const getCurrentUser = (token: string) => request<{ user: Account }>('/auth/me', {}, token);
export const getAuthorizedPlayback = (mediaId: string, token: string) => request<{ source: { label: string; url: string } }>(`/media/${mediaId}/playback`, {}, token);
