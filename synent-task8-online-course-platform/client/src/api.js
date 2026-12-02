
const browserHost = window.location.hostname || 'localhost';
const API_URL = (
  import.meta.env.VITE_API_URL ||
  `http://${browserHost}:8080/api`
).replace(/\/+$/, '');

export async function api(path, options = {}) {
  const token = localStorage.getItem('nexa_token');
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers = {
    ...(options.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers
    });
  } catch (error) {
    console.error('API connection error:', error);

    throw new Error(
      `Cannot connect to the backend at ${API_URL}. Check that the backend is running on port 8080.`
    );
  }

  const contentType = response.headers.get('content-type') || '';

  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : {};

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
}

export async function downloadFile(path, filename) {
  const token = localStorage.getItem('nexa_token');
  const response = await fetch(`${API_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || `Download failed with status ${response.status}`);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export const money = (amount) =>
  amount === 0
    ? 'Free'
    : `৳${Number(amount).toLocaleString('en-US')} BDT`;

export const imageFallback =
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900';
