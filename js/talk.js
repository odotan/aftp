// Talk on WhatsApp: the button on every project, and the page talk/ that other apps link to. The bot behind it is in whatsapp/.
// The one place for its number: the country's code and the digits, with no plus. While it's empty there's no button anywhere.
globalThis.TALK = {
  number: '',
  // name: the bot finds the project by it. What someone taps only opens their own WhatsApp, with these words ready to send.
  link(name) { return this.number && `https://wa.me/${this.number}?text=${encodeURIComponent(LANG('Hi! Tell me about {name}', { name }))}`; },
  // the button for a project's card, or nothing. A posted project can get another name, so the link is made anew when it's tapped.
  button(card) { if (!this.number) return ''; const a = Object.assign(document.createElement('a'), { className: 'button light talk', textContent: LANG('Talk on WhatsApp'), target: '_blank', rel: 'noopener noreferrer' }); (a.onclick = () => { a.href = this.link(card.dataset.name); })(); return a; },
};
if (TALK.number) document.querySelectorAll('.when-talk').forEach(e => { e.hidden = false; });
