// Passkeys, checked with the browser standard's own steps (WebAuthn, sections 7.1 and 7.2) and nothing but the built-in crypto.
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const text64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const random = n => text64(crypto.getRandomValues(new Uint8Array(n)));
export const hash = async s => text64(await crypto.subtle.digest('SHA-256', typeof s === 'string' ? new TextEncoder().encode(s) : s));

const KINDS = { '-7': [{ name: 'ECDSA', namedCurve: 'P-256' }, { name: 'ECDSA', hash: 'SHA-256' }], '-257': [{ name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, 'RSASSA-PKCS1-v1_5'] };
const keyOf = (key, alg) => crypto.subtle.importKey('spki', bytes(key), KINDS[alg][0], false, ['verify']);

// what the browser says it signed, and for which site. Answers the challenge, which the caller has to know.
async function said(clientData, authData, type, site) {
  const c = JSON.parse(new TextDecoder().decode(clientData)), host = new URL(site).hostname;
  if (c.type !== type || c.origin !== site || c.crossOrigin === true) throw new Error('not from the site');
  if (authData.length < 37 || text64(authData.slice(0, 32)) !== await hash(host)) throw new Error('for another site');
  if ((authData[32] & 5) !== 5) throw new Error('nobody was there');      // someone pressed it, and the device knows it's them
  return c.challenge;
}
// a new one. With no maker's certificate, all that counts is that the key works from now on, so the browser's own copy of it is enough.
export async function made({ id, key, alg, clientData, authData }, site) {
  const auth = bytes(authData), challenge = await said(bytes(clientData), auth, 'webauthn.create', site);
  if (!(auth[32] & 64) || !Object.hasOwn(KINDS, alg)) throw new Error('no key');
  const long = auth[53] << 8 | auth[54];
  if (long < 16 || long > 1023 || text64(auth.slice(55, 55 + long)) !== id) throw new Error('another key');
  await keyOf(key, alg);
  return { challenge, passkey: { id, key, alg: Number(alg) } };
}
// signing in: the signature has to fit the key that was kept
export async function used({ clientData, authData, signature }, { key, alg }, site) {
  const client = bytes(clientData), auth = bytes(authData), challenge = await said(client, auth, 'webauthn.get', site);
  const signed = new Uint8Array([...auth, ...new Uint8Array(await crypto.subtle.digest('SHA-256', client))]);
  let sig = bytes(signature); if (alg === -7) sig = plain(sig);
  if (!await crypto.subtle.verify(KINDS[alg][1], await keyOf(key, alg), sig, signed)) throw new Error('wrong signature');
  return challenge;
}
// passkeys write the two numbers of a signature with their lengths before them. The built-in crypto wants just the numbers, 32 bytes each.
function plain(der) {
  const out = new Uint8Array(64); let at = 2;
  if (der[0] !== 48 || der[1] !== der.length - 2) throw new Error('not a signature');
  for (const end of [32, 64]) {
    if (der[at] !== 2) throw new Error('not a signature');
    let n = der.slice(at + 2, at + 2 + der[at + 1]); at += 2 + der[at + 1];
    while (n.length > 32 && n[0] === 0) n = n.slice(1);
    if (n.length > 32) throw new Error('not a signature');
    out.set(n, end - n.length);
  }
  if (at !== der.length) throw new Error('not a signature');
  return out;
}
