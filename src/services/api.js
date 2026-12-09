const normalizeServerUrl = (url) => url.trim().replace(/\/+$/, '').replace(/\/api(\/v1)?$/, '');

// In production on Netlify, use same-origin paths (/api/v1, /uploads) proxied via public/_redirects
// so auth cookies are first-party and never blocked as third-party cookies.
export const SERVER_URL = import.meta.env.PROD
  ? ''
  : normalizeServerUrl(import.meta.env.VITE_SERVER_URL || 'http://localhost:5000');

const API_URL = import.meta.env.PROD
  ? '/api/v1'
  : (import.meta.env.VITE_API_URL || `${SERVER_URL}/api/v1`).trim().replace(/\/+$/, '');

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  if (options.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const responseData = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(responseData.message || 'The request could not be completed.');
    error.status = response.status;
    throw error;
  }

  return responseData;
}
