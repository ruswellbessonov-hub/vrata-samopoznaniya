const gameFinale = (() => {
  const objects = ['ключ', 'щит', 'фонарь'];
  const intentions = { clarity: 'ясности', support: 'внутренней опоры', courage: 'решимости', freedom: 'свободы' };
  const deadlines = ['сегодня', 'в ближайшие три дня', 'на этой неделе'];
  const reminders = ['запись в календаре', 'разговор с близким', 'предмет на видном месте', 'сохранённый свиток'];
  const bridgePhrases = ['Я могу назвать свои возможности', 'Моё согласие имеет вес', 'Я могу попросить время на решение'];
  function actions(state) {
    return [state.work === 'yes' ? 'Обсудить посильную нагрузку' : 'Обсудить распределение дел', 'Выделить 20 минут для своего проекта', 'Попросить конкретную помощь', 'Изучить интересующее направление', 'Запланировать восстановление сил', 'Свой шаг'];
  }
  function action(state) {
    const chapter = state.chapters.observatory;
    return chapter.answers[0] === 5 ? chapter.note.trim().replace(/\s+/g, ' ') : actions(state)[chapter.answers[0]];
  }
  function number(state) {
    let value = [...state.birth.date].reduce((sum, char) => sum + (Number(char) || 0), 0);
    if (!value) value = 1 + Object.values(state.chapters).reduce((sum, c) => sum + c.answers.reduce((n, a) => n + (a || 0), 0), 0) % 9;
    while (value > 9) value = String(value).split('').reduce((sum, digit) => sum + Number(digit), 0);
    return value;
  }
  function seed(state) {
    return [...[state.birth.date, state.birth.time, state.birth.place, state.intention].join('|')].reduce((hash, char) => (Math.imul(hash, 31) + char.codePointAt(0)) >>> 0, 7);
  }
  function constellation(state) {
    let value = seed(state);
    return Array.from({length:5}, (_, index) => {
      value = (Math.imul(value,1664525) + 1013904223) >>> 0;
      return {x:484 + value % 74, y:236 + ((value >>> 8) % 52)};
    });
  }
  function reading(state) {
    const c = state.chapters, digit = number(state);
    const quality = ['начала', 'сотрудничества', 'выражения', 'устойчивости', 'перемен', 'заботы', 'исследования', 'воплощения', 'завершения'][digit - 1];
    const element = ['огонь', 'земля', 'воздух', 'вода'][(digit + c.mirrors.answers[0] + c.forge.answers[0]) % 4];
    const resource = ['Ты умеешь замечать момент, когда собственное желание отступает перед чужим мнением.', 'Тебе важен отклик людей, и ты учишься оставлять место своему голосу.', 'Ты способен идти дальше вместе с сомнениями, сохраняя внимание к себе.', 'В твоём выборе проявилась готовность держаться собственного направления.'][c.mirrors.answers[0]];
    const shadow = ['чувство вины', 'страх конфликта', 'страх потерять расположение', 'привычку справляться самостоятельно'][c.bridge.answers[2]];
    const permission = ['отдых', 'помощь', 'ошибку', 'перемену решения'][c.garden.answers[1]];
    const gift = ['опыт', 'способность заботиться', 'смелость начинать', 'верность важному для себя'][c.garden.answers[2]];
    const paragraphs = [
      `Шесть огней храма собрались в твоей печати. Ты пришёл за ощущением ${intentions[state.intention]}, и эта нить прошла через весь путь. В символике ${state.birth.date ? 'твоей даты рождения' : 'твоих выборов'} звучит число ${digit} — образ ${quality}. Ведущая стихия путешествия — ${element}. Это язык образов для размышления о себе.`,
      `${resource} Из Сада Луны ты берёшь ${gift}. Этот ресурс уже назван твоими собственными ответами. Его можно поддержать небольшим решением, которое учитывает твои силы и желание.`,
      `В тени моста ты встретил ${shadow}. Когда этот отклик усиливается, полезно вспомнить выбранные слова: «${bridgePhrases[c.bridge.answers[3]]}». Они могут дать паузу перед привычным ответом. Прислушайся к тому, где согласие оставляет тебе пространство, а где рождает напряжение.`,
      `Урок лунного сада — разрешить себе ${permission}. Бережность здесь становится частью движения. Твой ${objects[c.forge.answers[0]]} из кузницы хранит ${['готовность открыть возможность', 'право защищать время и силы', 'интерес к ещё неизвестному пути'][c.forge.answers[0]]}. Дракон предлагает проверить этот образ простым действием.`,
      `Послание хранителя: «Твой огонь крепнет, когда ты даёшь ему место в обычном дне». Ты выбираешь: ${action(state).replace(/[.!?]+$/, '')}. Срок — ${deadlines[c.observatory.answers[1]]}. Вернись к этому шагу в выбранное время и заметь, что изменилось в твоём ощущении опоры.`
    ];
    const additions = [' Необязательно знать весь маршрут, чтобы увидеть ближайший поворот.', ' Ты можешь изменить размер шага, сохранив важное для себя направление.', ' Пусть печать напоминает о праве слышать себя и просить поддержку.'];
    let text = paragraphs.join('\n\n');
    for (const sentence of additions) { if ([...text.replace(/\n/g, '')].length >= 1320) break; text += sentence; }
    const length = [...text].length;
    if (length < 1300 || length > 1500) throw new Error('Reading length outside 1300–1500: ' + length);
    return text;
  }
  function scroll(state) {
    const forge = state.chapters.forge, obs = state.chapters.observatory;
    const note = forge.answers[1] === 4 ? '\nЛичные слова: ' + forge.note : '';
    return 'Врата самопознания\nНаталья Бессонова\n\n' + reading(state) + '\n\nТвой предмет: ' + objects[forge.answers[0]] + note + '\nТвой шаг: ' + action(state) + '\nСрок: ' + deadlines[obs.answers[1]] + '\nНапоминание: ' + reminders[obs.answers[2]] + '\n\n' + location.origin + location.pathname;
  }
  function download(blob, filename) {
    const url = URL.createObjectURL(blob), anchor = document.createElement('a');
    anchor.href = url; anchor.download = filename; document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function save(state) { download(new Blob([scroll(state)], { type: 'text/plain;charset=utf-8' }), 'Свиток-пути.txt'); }
  async function share(state) {
    const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 1200;
    const pen = canvas.getContext('2d'), art = new Image(); art.src = 'scene8.webp'; await art.decode();
    pen.drawImage(art, 0, 0, 900, 1350);
    pen.save(); pen.scale(900/1024,900/1024); pen.strokeStyle='#ffe2a6'; pen.lineWidth=1.5; pen.beginPath();
    const stars = constellation(state);
    stars.forEach((point,index) => index ? pen.lineTo(point.x,point.y) : pen.moveTo(point.x,point.y)); pen.stroke();
    pen.fillStyle='#fff0c1'; for (const point of stars) {pen.beginPath();pen.arc(point.x,point.y,3,0,Math.PI*2);pen.fill();} pen.restore();
    const shade = pen.createLinearGradient(0, 600, 0, 1200); shade.addColorStop(0, 'transparent'); shade.addColorStop(.7, '#151023ed'); shade.addColorStop(1, '#151023');
    pen.fillStyle = shade; pen.fillRect(0, 0, 900, 1200);
    pen.textAlign = 'center'; pen.fillStyle = '#ffe8b5'; pen.font = '44px Georgia'; pen.fillText('Врата самопознания', 450, 870);
    pen.font = '30px Georgia';
    const words = bridgePhrases[state.chapters.bridge.answers[3]].split(' '), lines = []; let line = '';
    for (const word of words) { const candidate = line ? line + ' ' + word : word; if (pen.measureText(candidate).width > 720) { lines.push(line); line = word; } else line = candidate; }
    if (line) lines.push(line); lines.forEach((value, i) => pen.fillText(value, 450, 956 + i * 44));
    pen.font = '25px Georgia'; pen.fillText('Наталья Бессонова', 450, 1120);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Image export unavailable');
    const file = new File([blob], 'Моя-небесная-печать.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Врата самопознания' }); }
      catch (error) { if (error.name === 'AbortError') throw error; download(blob, file.name); }
    } else download(blob, file.name);
  }
  return { objects, intentions, deadlines, reminders, bridgePhrases, actions, action, number, seed, constellation, reading, scroll, save, share };
})();
