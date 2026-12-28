// Serves the Cards app, the folder cards/, at cards.aftpeople.net: an address of its own, so that nothing on the site's other pages can read what the app keeps in a browser.
// Nothing is asked for and nothing is kept here: it hands out files, and never sees a phrase, a word or an address of a wallet.
const YEAR = 'public, max-age=31536000, immutable', WEEK = 'public, max-age=604800';

export async function cards(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('No.', { status: 405, headers: { Allow: 'GET, HEAD' } });
  const url = new URL(request.url), found = await env.CARDS.fetch(request), headers = new Headers(found.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('X-Robots-Tag', 'noindex');
  headers.set('Strict-Transport-Security', 'max-age=31536000');
  // the page brings its own rules for what it may load; which page it may stand in can only be said here
  headers.set('Content-Security-Policy', `frame-ancestors 'self' ${env.SITE}`);
  headers.set('Permissions-Policy', 'camera=(self), clipboard-read=(self), clipboard-write=(self), web-share=(self), autoplay=(self), microphone=(), geolocation=(), payment=(), usb=()');
  headers.set('Cache-Control', !found.ok ? 'no-store' : /^\/external\/[^/]*\d\.\d/.test(url.pathname) ? YEAR : url.searchParams.has('v') ? WEEK : 'no-cache');
  return new Response(found.body, { status: found.status, statusText: found.statusText, headers });
}
