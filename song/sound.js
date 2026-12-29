// The microphone, playing, and what's kept on this phone. This page can't send anything: index.html forbids every connection (connect-src 'none').
const SOUND = (() => {
  let context; const audio = () => { context ??= new (window.AudioContext || window.webkitAudioContext)(); if (context.state === 'suspended') context.resume().catch(() => {}); return context; };

  // ---- listening ----
  // Music needs the sound as it is, so everything that a phone does to make calls clearer is off.
  const RAW = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
  const TYPES = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'], EACH = 40;
  // most: seconds. draw(pitches, loud, seconds) is called while it listens. Answers { stop, done }, and done brings { blob, line, loud }.
  async function listen(most, draw) {
    const sound = audio(), stream = await navigator.mediaDevices.getUserMedia(RAW);
    try { return hears(sound, stream, most, draw); } catch (e) { stream.getTracks().forEach(t => t.stop()); throw e; }      // whatever fails, the microphone doesn't stay on
  }
  function hears(sound, stream, most, draw) {
    const live = []; let loudest = 0, over, timer, recorder = null; const pieces = [];
    const ear = sound.createAnalyser(); ear.fftSize = sound.sampleRate > 50000 ? 8192 : 4096; const from = sound.createMediaStreamSource(stream); from.connect(ear); const x = new Float32Array(ear.fftSize);
    const type = window.MediaRecorder && TYPES.find(t => MediaRecorder.isTypeSupported(t));
    if (window.MediaRecorder) try { recorder = new MediaRecorder(stream, { ...type && { mimeType: type }, audioBitsPerSecond: 64000 }); recorder.ondataavailable = e => { if (e.data.size) pieces.push(e.data); }; recorder.start(); } catch { recorder = null; }      // no recording then, but it still listens and can name the song
    const start = performance.now(), done = new Promise(ok => { over = ok; });
    const look = () => {
      ear.getFloatTimeDomainData(x); const s = CORE.slower(x, sound.sampleRate), loud = Math.sqrt(s.reduce((t, v) => t + v * v, 0) / s.length); loudest = Math.max(loudest, loud);
      const seconds = (performance.now() - start) / 1000; while (live.length < seconds * 1000 / EACH) live.push(CORE.pitch(s, s.length - CORE.FRAME)); draw(live, loud, seconds); if (seconds >= most) stop();
    };
    let ended = false;
    function stop() {
      if (ended) return; ended = true; clearInterval(timer); removeEventListener('pagehide', stop); document.removeEventListener('visibilitychange', away);
      const last = async () => {
        stream.getTracks().forEach(t => t.stop()); from.disconnect(); const blob = pieces.length ? new Blob(pieces, { type: recorder.mimeType || type }) : null; let line = live.flatMap(v => [v, v]);
        if (blob) try { const all = await sound.decodeAudioData(await blob.arrayBuffer()); line = CORE.line(all.getChannelData(0), all.sampleRate); } catch {}      // a browser that can't read its own recording: what was heard while it listened will do
        over({ blob, line, loud: loudest });
      };
      if (recorder?.state === 'recording') { recorder.onstop = last; recorder.stop(); } else last();
    }
    const away = () => { if (document.hidden) stop(); }; addEventListener('pagehide', stop); document.addEventListener('visibilitychange', away);
    timer = setInterval(look, EACH); away(); return { stop, done };
  }

  // ---- playing: one thing at a time ----
  let now = null, quiet = () => {}; const heard = new Set(), tell = () => heard.forEach(f => f(now));
  function silence() { quiet(); quiet = () => {}; if (now !== null) { now = null; tell(); } }
  function play(id, what) {
    const same = now === id; silence(); if (same) return; now = id;
    const end = () => { if (now === id) silence(); };
    if (what instanceof Blob) { const url = URL.createObjectURL(what), a = new Audio(url); a.onended = a.onerror = end; quiet = () => { a.pause(); URL.revokeObjectURL(url); }; a.play().catch(end); }
    else { const { stop, seconds } = hum(what), t = setTimeout(end, seconds * 1000 + 200); quiet = () => { clearTimeout(t); stop(); }; }
    tell();
  }
  // Notes as someone would hum them: they slide into each other, and shake a little.
  function hum(notes) {
    const sound = audio(), voice = sound.createOscillator(), shake = sound.createOscillator(), deep = sound.createGain(), soft = sound.createBiquadFilter(), out = sound.createGain(); let t = sound.currentTime + .08; const from = t;
    voice.type = 'triangle'; shake.frequency.value = 5.2; deep.gain.value = 9; shake.connect(deep).connect(voice.detune); soft.type = 'lowpass'; soft.frequency.value = 1400; voice.connect(soft).connect(out).connect(sound.destination); out.gain.value = 0;
    notes.forEach(([n, long], i) => { voice.frequency.setTargetAtTime(440 * 2 ** ((n - 69) / 12), t, i ? .025 : .001); out.gain.setTargetAtTime(.32, t, .03); t += long; out.gain.setTargetAtTime(.05, t - .06, .015); });
    out.gain.setTargetAtTime(0, t, .05); voice.start(); shake.start(); voice.stop(t + .4); shake.stop(t + .4);
    return { seconds: t - from, stop: () => { out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(0, sound.currentTime, .02); voice.stop(sound.currentTime + .1); shake.stop(sound.currentTime + .1); } };
  }

  // ---- recordings, kept in the browser's own database on this phone ----
  // As plain bytes: Safari's private windows don't take a Blob.
  const base = () => new Promise((ok, no) => { const r = indexedDB.open('song', 1); r.onupgradeneeded = () => r.result.createObjectStore('sound'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const ask = async (way, what) => { try { const b = await base(); return await new Promise((ok, no) => { const t = b.transaction('sound', way), r = what(t.objectStore('sound')); t.oncomplete = () => { b.close(); ok(r.result); }; t.onerror = t.onabort = () => { b.close(); no(t.error); }; }); } catch { return null; } };
  return {
    listen, play, silence, audio, get now() { return now; }, onplay: f => heard.add(f), can: () => !!navigator.mediaDevices?.getUserMedia,
    keep: async (id, blob) => { const bytes = await blob.arrayBuffer(); return ask('readwrite', s => s.put({ type: blob.type, bytes }, id)); }, read: async id => { const r = await ask('readonly', s => s.get(id)); return r ? new Blob([r.bytes], { type: r.type }) : null; }, drop: id => ask('readwrite', s => s.delete(id)), clear: () => ask('readwrite', s => s.clear()),
  };
})();
