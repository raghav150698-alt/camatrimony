export const MAINTENANCE_MESSAGE = '500 Internal Server Error';

const pausedPages = new Set(['/login', '/register', '/signup', '/sign-up']);

export function maintenanceResponse(request, env, scope) {
  if (env.MAINTENANCE_MODE !== 'true') return null;
  let path = new URL(request.url).pathname;
  try { path = decodeURIComponent(path); } catch { /* Invalid paths follow normal routing. */ }
  path = path.replace(/\/+$/, '') || '/';
  if (!pausedPages.has(path)) return null;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${MAINTENANCE_MESSAGE}</title></head><body><h1>${MAINTENANCE_MESSAGE}</h1><hr></body></html>`, {
    status: 500,
    headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store, max-age=0', 'Retry-After': '3600', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'", 'X-Content-Type-Options': 'nosniff'},
  });
}
