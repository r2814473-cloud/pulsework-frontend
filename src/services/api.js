export const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';
const API_URL = import.meta.env.VITE_API_URL || `${SERVER_URL}/api/v1`;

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
