export const PREVIEW_ORIGIN = 'https://id-preview--3c6ff3b4-5015-40e4-82a0-1c4e400456fb.lovable.app';
export const EDITOR_PREVIEW_ORIGIN = 'https://3c6ff3b4-5015-40e4-82a0-1c4e400456fb.lovableproject.com';
export const PREVIEW_ORIGINS = [PREVIEW_ORIGIN, EDITOR_PREVIEW_ORIGIN];

export function corsOrigins(value = process.env.FRONTEND_URL) {
  const configured = (value || 'http://localhost:5173').split(',').map(origin => origin.trim()).filter(Boolean);
  return [...new Set([...configured, ...PREVIEW_ORIGINS])];
}
