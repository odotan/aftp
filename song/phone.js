// The one place where the pages meet the phone's own app (../ios and ../android). In a browser there's no such app, and nothing here does anything.
// Down: { n, do: 'ready' | 'listen' | 'stop' | 'find' | 'share' | 'settings', ... }. Up: PHONE.up({ n, back }) answers one of those, { sound, rate } is what the microphone hears (16 bits, one voice, as base64), { ended } says that the phone took the microphone away.
const PHONE = (() => {
  const ios = window.webkit?.messageHandlers?.phone, android = window.AndroidPhone, real = !!(ios || android), waiting = {}; let n = 0, ear = () => {};
  const ask = (what, more = {}) => new Promise(ok => { waiting[++n] = ok; const text = JSON.stringify({ n, do: what, ...more }); if (ios) ios.postMessage(text); else android.call(text); });
  const up = m => { if (m.n) { waiting[m.n]?.(m.back || {}); delete waiting[m.n]; } if (m.sound || m.ended) ear(m); };
  const bytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
  const text = async blob => { const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  if (real) document.documentElement.classList.add('app');
  return { real, ask, up, bytes, text, onsound: f => { ear = f; } };
})();
