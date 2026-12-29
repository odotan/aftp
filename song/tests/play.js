// Plays the app and writes down what it saw. play.py runs it, in the place of someone who presses the buttons.
(async () => {
  const rest = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), press = t => { const b = [...document.querySelectorAll('button, a')].find(b => b.textContent === t); if (!b) throw new Error('no button: ' + t); b.click(); }, has = t => $('main').textContent.includes(t), h1 = () => $('h1').textContent; let bad = 0; window.seen = [];
  const same = (what, got, want) => { const ok = String(got) === String(want); if (!ok) bad++; seen.push(`${ok ? 'ok ' : 'BAD'} ${what}${ok ? '' : `: ${got}, not ${want}`}`); };
  const type = (e, t) => { e.value = t; e.dispatchEvent(new Event('input')); };
  try {
    localStorage.clear(); await SOUND.clear();
    $('.record').click(); await rest(700); same('listening', $('.told').textContent.startsWith('Listening'), true); $('.record').click(); await rest(200); same('looking', h1(), 'Looking for it'); await rest(2500); same('named', h1() + $('h2').textContent, 'Is it this one?Greensleeves');
    press('Yes, that’s it'); same('kept', h1() + SCREENS.songs[0].found.title + SCREENS.songs[0].line.length, 'Found itGreensleeves0'); press('Find another song');
    window.unknown = 1; $('.record').click(); await rest(400); $('.record').click(); await rest(3200); same('not named', h1() + has('I didn’t recognize it'), 'Let’s ask peopletrue');
    document.querySelectorAll('.chips button')[1].click(); type($('textarea'), 'a low voice'); press('Ask people'); await rest(300); same('asking', h1() + has('a low voice') + has('Rock'), 'Asking peopletruetrue'); same('the recording is kept', !!(await SOUND.read(SCREENS.song.id)), true); same('and not in the list', localStorage.getItem('song.list').includes('"blob"'), false);
    press('Answer on this phone'); type($('form input'), 'My Song'); $('form').requestSubmit(); same('a real answer', h1() + $('.answer h2').textContent + $('.answer').textContent.includes('made up'), 'Someone answeredMy Songfalse');
    press('Not this one'); same('not this one', $('.answer').classList.contains('no'), true); press('Answer on this phone'); type($('form input'), 'Another'); $('form').requestSubmit(); press('That’s it'); same('found', h1() + $('h2').textContent, 'Found itAnother'); await rest(200); same('its recording is gone', await SOUND.read(SCREENS.songs[0].id), null);
    press('Your songs'); same('the list', document.querySelectorAll('.one').length, 2); press('Delete everything'); press('Yes, delete everything'); same('empty', document.querySelectorAll('.one').length + localStorage.getItem('song.list'), '0[]');
    press('Find a song'); press('I can only describe it'); press('Ask people'); same('nothing to ask with', h1() + $('.told').textContent, 'Let’s ask peopleRecord something or write a few words first.'); type($('textarea'), 'only words'); press('Ask people'); await rest(4300); same('a made-up answer', $('.answer').textContent.includes('made up'), true); press('That’s it'); same('says that it isn’t real', has('there’s no such song'), true);
    press('Help others'); const forms = document.querySelectorAll('.one form'); same('questions', forms.length, 7); type(forms[0].querySelector('input'), 'jingle bells'); forms[0].requestSubmit(); same('wrong', has('It isn’t that one'), true); const f = $('.one form'); type(f.querySelector('input'), 'the tetris song'); f.requestSubmit(); same('right', has('Yes, that’s it. Thank you!') && document.querySelectorAll('.one form').length === 6, true);
    document.querySelectorAll('.chips button')[0].click(); same('nobody asks about pop', has('Nobody is looking'), true); document.querySelectorAll('.chips button')[0].click(); same('no undefined', has('undefined') || has('null'), false);
    localStorage.clear(); seen.push(bad ? `${bad} BAD` : 'all good');
  } catch (e) { seen.push('BAD ' + e.message); }
  window.over = true;
})();
