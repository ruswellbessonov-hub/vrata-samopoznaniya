const journeyState = (() => {
  const storageKey = 'vrata-journey-v1';
  const intentions = ['clarity', 'support', 'courage', 'freedom'];
  const questionCounts = { mirrors: [4, 4], bridge: [3, 4, 4, 3], garden: [4, 4, 4], forge: [3, 5], observatory: [6, 3, 4] };
  function fresh() {
    return {
      version: 1, started: false, page: 0,
      birth: { date: '', time: '', place: '', unknown: false },
      work: null, intention: null, ending: false,
      chapters: {
        mirrors: { step: 0, answers: [null, null], angles: [0, 0, 0], complete: false },
        bridge: { step: 0, answers: [null, null, null, null], stones: 0, complete: false },
        garden: { step: 0, answers: [null, null, null], complete: false },
        forge: { step: 0, answers: [null, null], heat: 0, note: '', complete: false },
        observatory: { step: 0, answers: [null, null, null], note: '', aligned: false, complete: false }
      }
    };
  }
  function inRange(value, maximum) {
    return Number.isInteger(value) && value >= 0 && value <= maximum;
  }
  function read() {
    const result = fresh();
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved || saved.version !== 1) return result;
      result.started = saved.started === true;
      result.page = inRange(saved.page, 8) ? saved.page : 0;
      const birth = saved.birth || {};
      result.birth.date = typeof birth.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(birth.date) ? birth.date : '';
      result.birth.time = typeof birth.time === 'string' && /^\d{2}:\d{2}$/.test(birth.time) ? birth.time : '';
      result.birth.place = typeof birth.place === 'string' ? birth.place.slice(0, 100) : '';
      result.birth.unknown = birth.unknown === true;
      result.work = ['yes', 'no'].includes(saved.work) ? saved.work : null;
      result.intention = intentions.includes(saved.intention) ? saved.intention : null;
      for (const [name, limits] of Object.entries(questionCounts)) {
        const input = saved.chapters?.[name] || {};
        const chapter = result.chapters[name];
        chapter.answers = limits.map((limit, index) => inRange(input.answers?.[index], limit - 1) ? input.answers[index] : null);
        const firstMissing = chapter.answers.indexOf(null);
        chapter.step = inRange(input.step, limits.length + 1) ? input.step : 0;
        if (firstMissing >= 0) chapter.step = Math.min(chapter.step, firstMissing);
        if (name === 'forge' || name === 'observatory') {
          chapter.note = typeof input.note === 'string' ? [...input.note.trim()].slice(0, 140).join('') : '';
          const customStep = name === 'forge' ? 1 : 0;
          if (chapter.answers[customStep] === (name === 'forge' ? 4 : 5) && !chapter.note) chapter.step = Math.min(chapter.step, customStep);
        }
        if (name === 'mirrors') {
          chapter.angles = [0, 1, 2].map(index => inRange(input.angles?.[index], 2) ? input.angles[index] : 0);
          chapter.complete = firstMissing < 0 && chapter.angles.every((angle, index) => angle === [1, 2, 1][index]);
        } else if (name === 'bridge') {
          chapter.stones = inRange(input.stones, 3) ? input.stones : 0;
          chapter.complete = firstMissing < 0 && chapter.stones === 3;
        } else if (name === 'forge') {
          chapter.heat = inRange(input.heat, 3) ? input.heat : 0;
          chapter.complete = firstMissing < 0 && chapter.heat === 3 && (chapter.answers[1] !== 4 || !!chapter.note);
        } else if (name === 'observatory') {
          chapter.aligned = input.aligned === true;
          chapter.complete = firstMissing < 0 && chapter.aligned && (chapter.answers[0] !== 5 || !!chapter.note);
        } else {
          chapter.complete = firstMissing < 0 && input.complete === true;
        }
        if (!chapter.complete) chapter.step = Math.min(chapter.step, limits.length);
      }
      if (result.page >= 2 && (!result.birth.date || !result.birth.place.trim() || (!result.birth.unknown && !result.birth.time))) result.page = 1;
      if (result.page >= 3 && (!result.work || !result.intention)) result.page = 2;
      if (result.page >= 4 && !result.chapters.mirrors.complete) result.page = 3;
      if (result.page >= 5 && !result.chapters.bridge.complete) result.page = 4;
      if (result.page >= 6 && !result.chapters.garden.complete) result.page = 5;
      if (result.page >= 7 && !result.chapters.forge.complete) result.page = 6;
      if (result.page >= 8 && !result.chapters.observatory.complete) result.page = 7;
      result.ending = saved.ending === true && Object.values(result.chapters).every(chapter => chapter.complete);
      return result;
    } catch {
      return result;
    }
  }
  let data = read();
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      const note = document.querySelector('#save-note');
      if (note) {
        note.hidden = false;
        note.textContent = 'Браузер не смог сохранить путь. Пока эта вкладка открыта, можно продолжать игру.';
      }
    }
  }
  return {
    intentions,
    get data() { return data; },
    save,
    reset() {
      data = fresh();
      save();
    }
  };
})();
