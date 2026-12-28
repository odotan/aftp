// /talk/#PROJECT opens WhatsApp with the bot and the project's name ready. An app that links here never has to know the number.
import { ours } from '../whatsapp/bot/projects.js';
const $ = id => document.getElementById(id); LANG.page();
function show() {
  const id = /^#([\w-]{1,60})$/.exec(location.hash)?.[1] ?? 'platform', name = LANG(ours.find(p => p.id === id)?.name ?? id), to = TALK.link(name);
  $('more').textContent = to ? LANG('About {name}. A helper answers, and shows you to the project’s group.', { name }) : LANG('Nobody answers there yet. Everything about the project is on its page.');
  $('ways').replaceChildren(...[to && [LANG('Open WhatsApp'), to], [LANG('See its page'), `../#${id}`]].filter(Boolean).map(([textContent, href]) => Object.assign(document.createElement('a'), { textContent, href })));
}
addEventListener('hashchange', show); show();
