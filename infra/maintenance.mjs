export const MAINTENANCE_MESSAGE = '500 Error';

const pausedPages = new Set(['/login', '/register', '/signup', '/sign-up']);

export function maintenanceResponse(request, env, scope) {
  if (env.MAINTENANCE_MODE !== 'true') return null;
  let path = new URL(request.url).pathname;
  try { path = decodeURIComponent(path); } catch { /* Invalid paths follow normal routing. */ }
  path = path.replace(/\/+$/, '') || '/';
  if (!pausedPages.has(path)) return null;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>500 Error</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#faf8f5;color:#73333e;font:16px system-ui}main{box-sizing:border-box;width:min(520px,calc(100% - 40px));padding:48px 28px;border:1px solid #e8e1d8;border-radius:18px;background:#fffefa;text-align:center}p{font-size:11px;letter-spacing:2px;color:#947448}h1{font:clamp(26px,5vw,36px)/1.3 Georgia,serif;margin:24px 0 0}</style></head><body><main><h1>${MAINTENANCE_MESSAGE}</h1></main></body></html>`, {
    status: 500,
    headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store, max-age=0', 'Retry-After': '3600', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'", 'X-Content-Type-Options': 'nosniff'},
  });
}
