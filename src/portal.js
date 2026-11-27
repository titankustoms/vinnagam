export async function request(action, { id, body, csrf } = {}) {
  const params = new URLSearchParams({ action });
  if (id) params.set('id', id);
  const options = { credentials: 'same-origin' };
  if (body !== undefined) {
    options.method = 'POST';
    options.headers = { 'X-CSRF-Token': csrf || '' };
    if (body instanceof FormData) {
      options.body = body;
    } else {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
  }
  const response = await fetch(`/api/index.php?${params}`, options);
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new Error(result?.error || 'The portal is temporarily unavailable. Please try again.');
  }
  return result;
}

export const PHOTO_TYPES = 'image/jpeg,image/png,image/webp,image/gif,image/avif';
export const VIDEO_TYPES = 'video/mp4,video/webm';

export function villageDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}
