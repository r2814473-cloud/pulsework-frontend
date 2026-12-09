// VITE_SERVER_URL should be the backend's base URL (e.g. https://my-api.onrender.com).
// A trailing slash or "/api/v1" is tolerated and stripped, so the API path is never doubled.
const normalizeServerUrl = (url) => url.trim().replace(/\/+$/, '').replace(/\/api(\/v1)?$/, '');

export const SERVER_URL = normalizeServerUrl(import.meta.env.VITE_SERVER_URL || 'http://localhost:5000');
const API_URL = (import.meta.env.VITE_API_URL || `${SERVER_URL}/api/v1`).trim().replace(/\/+$/, '');

if (import.meta.env.PROD && !import.meta.env.VITE_SERVER_URL && !import.meta.env.VITE_API_URL) {
  console.warn(
    '[PulseWork] VITE_SERVER_URL is not set, so API calls are going to the placeholder http://localhost:5000. ' +
      'Set VITE_SERVER_URL to your backend URL in the Netlify environment variables and redeploy.',
  );
}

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
