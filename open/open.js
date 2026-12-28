// Passes a tap on to Mail or Phone. The link says what to open after its #: #mail=ADDRESS or #tel=NUMBER, the number with its country code and digits only.
// Nothing is stored, and nothing is sent: a browser keeps what stands after the # to itself.
{
  LANG.page();
  const $ = id => document.getElementById(id);
  const say = d => d.startsWith('972') && d.length === 12 ? `+972 ${d.slice(3, 5)}-${d.slice(5, 8)}-${d.slice(8)}` : '+' + d;

  // only a plain address or a plain number gets through, so a link can't slip in a subject, a copy to someone or a dialing code
  function read(hash) {
    const [, kind, raw = ''] = /^#(mail|tel)=(.*)$/.exec(hash) || [];
    let value = ''; try { value = decodeURIComponent(raw); } catch {}
    if (kind === 'mail' && value.length < 255 && /^[\w.+'-]+@[a-z\d-]+(\.[a-z\d-]+)+$/i.test(value)) return { title: LANG('Write an email'), more: value, ways: [[LANG('Open Mail'), 'mailto:' + value.replace(/[^\w.@-]/g, encodeURIComponent)]], go: true };
    if (kind === 'tel' && /^\d{6,15}$/.test(value)) return { title: say(value), more: LANG('Call, or send a message.'), ways: [[LANG('Call'), 'tel:+' + value], [LANG('Message'), 'sms:+' + value]] };
    return null;
  }

  function show() {
    const it = read(location.hash); if (!it) return;
    history.replaceState(null, '', location.pathname);          // so the number or address doesn't stay in the browser's history
    $('title').textContent = document.title = it.title; if (/\d/.test(it.title)) document.title = LANG('Call or message');
    $('more').textContent = it.more; $('title').dir = 'auto'; $('more').dir = 'auto'; $('note').hidden = false;
    $('ways').replaceChildren(...it.ways.map(([words, href]) => Object.assign(document.createElement('a'), { textContent: words, href })));
    if (!it.go) return;                                         // Mail opens by itself, once the page is drawn; the button is there if it doesn't
    const open = () => setTimeout(() => { location.href = it.ways[0][1]; }, 60);
    if (document.readyState === 'complete') open(); else addEventListener('load', open, { once: true });
  }
  addEventListener('hashchange', show);
  show();
}
