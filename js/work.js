// The work on a project with open code, on its own page: what's asked for, what's being worked on and what went in last. It comes from GitHub's open data, with no key, when the card is opened.
// Anybody can write on GitHub, and nobody has looked at those words here. So a title only shows when the project's own people wrote it or gave it to someone. The rest is only counted.
const WORK = (() => {
  const KEY = 'aftp-work', KEEP = 10 * 60e3, OWN = ['OWNER', 'MEMBER', 'COLLABORATOR'], asked = new Map(), codes = new WeakMap();
  const make = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text }, more);
  const when = t => LANG.date(t, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const words = t => { const s = RULES.clean(t, 200, false); return s.length > 80 ? s.slice(0, 78).replace(/\s+\S*$/, '') + '…' : s; };
  const get = async path => { const r = await fetch('https://api.github.com/repos/' + path, { headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) throw r.status; return r.json(); };

  // Two questions for each project, and the answers are kept for ten minutes: GitHub answers 60 an hour.
  async function load(repo) {
    let kept = {}; try { kept = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch {}
    if (Date.now() - kept[repo]?.at < KEEP) return kept[repo];
    const [open, last] = await Promise.all([get(`${repo}/issues?state=open&per_page=100`).catch(e => { if (e === 410) return []; throw e; }), get(`${repo}/commits?per_page=10`)]);
    const own = open.filter(i => OWN.includes(i.author_association) || i.assignees?.length), by = i => (i.assignees?.length ? i.assignees : [i.user]).map(u => u.login).join(', ');
    const work = { at: Date.now(),
      wanted: own.filter(i => !i.pull_request && !i.assignees?.length).map(i => ({ says: words(i.title), no: i.number })),
      doing: own.filter(i => i.pull_request || i.assignees?.length).map(i => ({ says: words(i.title), no: i.number, by: by(i), change: !!i.pull_request })),
      others: open.filter(i => !own.includes(i) && !i.pull_request).length, offered: open.filter(i => !own.includes(i) && i.pull_request).length,
      last: last.filter(c => c.author?.type !== 'Bot' && !/\[bot\]$/.test(c.author?.login || '') && c.parents?.length < 2).slice(0, 2).map(c => ({ says: words(c.commit.message.split('\n')[0]), by: c.author?.login || words(c.commit.author.name), day: when(c.commit.author.date) })) };
    try { sessionStorage.setItem(KEY, JSON.stringify({ ...kept, [repo]: work })); } catch {}
    return work;
  }

  const link = (text, href) => make('a', text, { href, ...(href.startsWith('https:') ? { target: '_blank', rel: 'noopener nofollow ugc' } : {}) });
  function row(title, ...lines) { const div = make('div', ''), dd = make('dd', ''); lines.filter(Boolean).forEach(line => { const p = make('p', ''); p.append(...line); dd.append(p); }); div.append(make('dt', title), dd); return div; }
  const some = (list, line, more) => [...list.slice(0, 3).map(line), list.length > 3 && [link(LANG('{n} more', { n: LANG.number(list.length - 3) }), more)]];
  function draw(card, code, w) {
    const repo = code.slice(19);
    const part = make('dl', '', { className: 'ways work' });
    part.append(
      row(LANG('Asked for'), ...some(w.wanted, i => [link(i.says, `${code}/issues/${i.no}`)], `${code}/issues`), w.others && [link(LANG('{n} more from others', { n: LANG.number(w.others) }), `${code}/issues`)], !w.wanted.length && !w.others && [LANG('Nothing right now.') + ' ', link(LANG('Ask for something'), `${code}/issues/new`)]),
      row(LANG('Being worked on'), ...some(w.doing, i => [link(i.says, i.change ? `try/#${repo}/${i.no}` : `${code}/issues/${i.no}`), ' · ', LANG('By {name}', { name: i.by })], `${code}/pulls`), w.offered && [link(LANG.many(w.offered, '{n} offered change waits for a look', '{n} offered changes wait for a look'), `try/#${repo}`)], !w.doing.length && !w.offered && [LANG('Nothing right now.')]),
      row(LANG('Went in last'), ...(w.last.length ? w.last.map(c => [make('span', c.says, { dir: 'auto' }), ' · ', LANG('By {name}', { name: c.by }), ' · ', c.day]) : [[LANG('Nothing yet.')]])));
    card.querySelector('.work')?.remove(); card.querySelector('.build').prepend(part);
  }

  // Without an answer the page stays as it was, and the next time the card is opened it asks again.
  async function show(card) {
    const code = card && codes.get(card); if (!code) return;
    const repo = code.slice(19); if (!asked.has(repo)) asked.set(repo, load(repo).catch(() => { asked.delete(repo); }));
    const work = await asked.get(repo); if (work && codes.get(card) === code && card.querySelector('.build')) draw(card, code, work);
  }
  function on(card, code) {                  // code: its address from RULES.code, or nothing
    if (codes.get(card) === code) return;
    card.querySelector('.work')?.remove(); codes.set(card, code); if (card.classList.contains('on')) show(card);
  }
  addEventListener('front', e => { const card = document.getElementById(e.detail); if (card && !card.querySelector('.work')) show(card); });
  return { on };
})();
