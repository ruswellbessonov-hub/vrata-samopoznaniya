const chapterJourney = (() => {
  const card = document.querySelector('#chapter-card');
  const title = document.querySelector('#chapter-title');
  const progress = document.querySelector('#chapter-progress');
  const question = document.querySelector('#chapter-question');
  const lead = document.querySelector('#chapter-lead');
  const options = document.querySelector('#chapter-options');
  const ritual = document.querySelector('#chapter-ritual');
  const feedback = document.querySelector('#chapter-feedback');
  const previous = document.querySelector('#chapter-prev');
  const next = document.querySelector('#chapter-next');
  const definitions = [
    {
      key: 'mirrors', title: 'Зал зеркал', seal: 'желания', nextLabel: 'На мост ветров',
      questions: () => [
        {
          text: 'Когда важное желание встречает неодобрение, что ты обычно делаешь?',
          choices: ['Откладываю его', 'Ищу согласие окружающих', 'Продолжаю, но сомневаюсь', 'Выбираю свой путь']
        },
        {
          text: {
            clarity: 'Что сейчас мешает тебе понять своё желание?',
            support: 'Что мешает тебе довериться своему ответу?',
            courage: 'Что удерживает тебя от первого шага?',
            freedom: 'Что сужает пространство для твоего выбора?'
          }[journeyState.data.intention] || 'Что сейчас мешает тебе понять своё желание?',
          choices: ['Чужие советы', 'Страх ошибиться', 'Усталость', 'Несколько важных возможностей']
        }
      ],
      reflection: answers => [
        'В зеркале ты заметил привычку откладывать своё желание. Дай ему место хотя бы в одном небольшом решении.',
        'Ты заметил, как много значит согласие окружающих. В этом зале твой собственный ответ стал источником света.',
        'Ты продолжаешь путь даже с сомнениями. Здесь можно признать свою неуверенность и всё же сделать шаг.',
        'Ты выбрал свой путь. Сохрани внимание к тому, что важно именно тебе, когда вокруг звучат другие мнения.'
      ][answers[0]]
    },
    {
      key: 'bridge', title: 'Мост ветров', seal: 'границ', nextLabel: 'В Сад Луны',
      questions: () => [
        {
          text: 'Какие слова сильнее всего отзываются тебе в этом ветре?',
          choices: ['Нельзя подводить людей', 'Сначала заслужи', 'Соглашайся, чтобы сохранить мир']
        },
        {
          text: journeyState.data.work === 'yes'
            ? 'Тебя просят взять ещё одну задачу. Сил уже мало. Как ты поступишь?'
            : 'Близкие просят ещё об одном деле. Сил уже мало. Как ты поступишь?',
          choices: ['Соглашусь и разберусь потом', 'Объясню, почему мне трудно', 'Предложу посильный объём', 'Откажусь']
        },
        {
          text: 'Что делает такой выбор трудным?',
          choices: ['Чувство вины', 'Страх конфликта', 'Страх потерять расположение', 'Привычка справляться самостоятельно']
        },
        {
          text: 'Какие слова ты хочешь взять с собой через мост?',
          choices: ['Я могу назвать свои возможности', 'Моё согласие имеет вес', 'Я могу попросить время на решение']
        }
      ],
      reflection: answers => 'На мосту ты выбрал слова «' + [
        'Я могу назвать свои возможности', 'Моё согласие имеет вес', 'Я могу попросить время на решение'
      ][answers[3]] + '». Вспомни эту фразу, когда следующий раз будешь решать, на что согласиться.'
    },
    {
      key: 'garden', title: 'Сад Луны', seal: 'принятия', nextLabel: 'В Кузницу дракона',
      questions: () => [
        {
          text: 'Выбери образ, который откликается тебе сейчас.',
          choices: ['Закрытая книга', 'Погасший фонарь', 'Пустое кресло', 'Каменная маска'],
          descriptions: ['Незавершённая история', 'Усталость', 'Нехватка близости', 'Необходимость держаться']
        },
        {
          text: 'Что тебе труднее всего разрешить себе сейчас?',
          choices: ['Отдых', 'Помощь', 'Ошибку', 'Перемену решения']
        },
        {
          text: 'Что из пережитого ты хочешь взять с собой дальше?',
          choices: ['Опыт', 'Способность заботиться', 'Смелость начинать', 'Верность важному для себя']
        }
      ],
      reflection: answers => 'Из Сада Луны ты берёшь с собой ' + [
        'опыт', 'способность заботиться', 'смелость начинать', 'верность важному для себя'
      ][answers[2]] + '. Лунный цветок сохранит этот выбор. Хранитель открывает проход в Кузницу дракона.'
    },
    {
      key: 'forge', title: 'Кузница дракона', seal: 'действия', nextLabel: 'В Обсерваторию',
      questions: () => [
        { text: 'Чему ты готов дать место в своей жизни?', choices: ['Ключ — открыть возможность', 'Щит — защитить время и силы', 'Фонарь — исследовать следующий шаг'] },
        { text: ['Какую возможность ты давно откладываешь?', 'Что ты хочешь перестать брать на себя?', 'В чём тебе сначала нужно разобраться?'][journeyState.data.chapters.forge.answers[0]],
          choices: [
            ['Личный проект', 'Новый разговор', 'Обучение', 'Перемены в привычном', 'Свой ответ'],
            ['Лишние обязательства', 'Чужую ответственность', 'Неудобные просьбы', 'Необходимость всегда быть сильным', 'Свой ответ'],
            ['Свои желания', 'Следующее направление', 'Доступные возможности', 'Необходимую поддержку', 'Свой ответ']
          ][journeyState.data.chapters.forge.answers[0] ?? 0] }
      ],
      reflection: answers => 'Твой ' + gameFinale.objects[answers[0]] + ' готов. Дракон вплёл в металл огонь действия. В Обсерватории ты выберешь небольшой шаг, который можно сделать за пределами храма.'
    },
    {
      key: 'observatory', title: 'Обсерватория', seal: 'направления', nextLabel: 'В Сердце храма',
      questions: () => [
        { text: 'Ты пришёл за ощущением ' + gameFinale.intentions[journeyState.data.intention] + '. Какой шаг поможет ему проявиться?', choices: gameFinale.actions(journeyState.data) },
        { text: 'Когда ты хочешь сделать этот шаг?', choices: ['Сегодня', 'В ближайшие три дня', 'На этой неделе'] },
        { text: 'Что напомнит тебе о выборе?', choices: ['Запись в календаре', 'Разговор с близким', 'Предмет на видном месте', 'Сохранённый свиток'] }
      ],
      reflection: () => 'Твой шаг — «' + gameFinale.action(journeyState.data) + '». Срок — ' + gameFinale.deadlines[journeyState.data.chapters.observatory.answers[1]] + '. Шестой огонь занял своё место. Храм готов открыть сердце.'
    }
  ];
  let active = 0;
  let advance;
  let goHome;
  function currentState() {
    return journeyState.data.chapters[definitions[active].key];
  }
  function clearRitual(chapter) {
    chapter.complete = false;
    if (active === 0) chapter.angles = [0, 0, 0];
    if (active === 1) chapter.stones = 0;
    if (active === 3) chapter.heat = 0;
    if (active === 4) chapter.aligned = false;
    journeyState.data.ending = false;
  }
  function renderRitual(chapter) {
    ritual.hidden = false;
    if (active === 0) {
      question.textContent = 'Проведи свет к звезде';
      lead.textContent = 'Веди свет от шара к звезде по пунктиру. Поворачивай зеркала на схеме нажатием или кнопками под ней.';
      const optics = mirrorChamber.trace(chapter.angles);
      const nextMirror = mirrorChamber.nextMirror(chapter.angles);
      ritual.innerHTML = '<div class="mirror-board" role="group" aria-label="Светящийся шар, три поворотных зеркала и звезда">'
        + '<canvas id="mirror-beam" aria-hidden="true"></canvas>'
        + '<span class="beam-source-label">Источник</span><span class="beam-star-label ' + (optics.complete ? 'awakened' : '') + '">Звезда</span>'
        + mirrorChamber.mirrors.map((point, index) =>
          '<button class="optical-mirror ' + (index === nextMirror ? 'needs-turn' : '')
          + (optics.reached.includes(index) ? ' receives-light' : '') + '" type="button" data-mirror="' + index
          + '" style="left:' + point.x + '%;top:' + point.y + '%;--angle:' + mirrorChamber.orientations[chapter.angles[index]] + 'deg"'
          + ' aria-label="Повернуть зеркало ' + (index + 1) + '. Сейчас ' + mirrorChamber.orientationLabels[chapter.angles[index]] + '."'
          + ' aria-describedby="chapter-feedback"><span class="mirror-surface" aria-hidden="true"></span><b aria-hidden="true">' + (index + 1) + '</b></button>'
        ).join('') + '</div>'
        + '<div class="mirror-controls" role="group" aria-label="Поворот зеркал">'
        + chapter.angles.map((_, index) => '<button type="button" data-mirror="' + index + '"'
          + ' class="mirror-turn-control ' + (index === nextMirror ? 'suggested' : '')
          + '" aria-label="Повернуть зеркало ' + (index + 1) + '">Повернуть ' + (index + 1) + '</button>').join('')
        + '</div><p class="beam-legend">Золотой луч — свет. Пунктир — путь к звезде.</p>'
        + '<button class="mirror-hint" type="button" data-mirror-hint ' + (chapter.complete ? 'hidden' : '') + '>Показать следующий поворот</button>';
    } else if (active === 1) {
      question.textContent = 'Пройди мост';
      lead.textContent = 'Касайся светящейся плиты. Следующий шаг проявится под твоими ногами.';
      ritual.innerHTML = '<div class="bridge-path">' + [0, 1, 2].map(index =>
        '<button type="button" data-stone="' + index + '" class="bridge-stone '
        + (index < chapter.stones ? 'crossed' : index === chapter.stones ? 'waiting' : '')
        + '" aria-label="Шаг ' + (index + 1) + '" '
        + (index === chapter.stones ? '' : 'disabled') + '><span></span></button>'
      ).join('') + '</div>';
    } else if (active === 2) {
      question.textContent = 'Опусти символ в воду';
      lead.textContent = 'Коснись воды. Пусть выбранный образ превратится в лунный цветок.';
      const symbols = ['книгу', 'фонарь', 'кресло', 'маску'];
      ritual.innerHTML = '<button class="water-basin ' + (chapter.complete ? 'bloomed' : '')
        + '" type="button" data-water aria-label="Опустить ' + symbols[chapter.answers[0]]
        + ' в воду" ' + (chapter.complete ? 'disabled' : '') + '>'
        + '<span class="water-ripple" aria-hidden="true"></span>'
        + '<span class="water-token token-' + chapter.answers[0] + '" aria-hidden="true"></span>'
        + '<span class="moon-flower" aria-hidden="true">'
        + Array.from({ length: 8 }, (_, index) => '<span style="--petal:' + index * 45 + 'deg"></span>').join('')
        + '<i></i></span></button>';
    }
    if (active === 3) {
      question.textContent = 'Пробуди металл';
      lead.textContent = 'Касайся огня под предметом. Каждый шаг проявит часть гравировки.';
      ritual.hidden = false;
      ritual.innerHTML = '<div class="forge-altar heat-' + chapter.heat + '"><div class="power-object object-' + chapter.answers[0] + '" aria-hidden="true"><i></i></div>'
        + '<p class="ritual-count">Гравировка: ' + chapter.heat + ' из 3</p><button class="gold-button" type="button" data-heat ' + (chapter.complete ? 'disabled' : '') + '>'
        + ['Разжечь огонь', 'Прогреть металл', 'Проявить гравировку', 'Предмет готов'][chapter.heat] + '</button></div>';
    } else if (active === 4) {
      question.textContent = 'Соедини звезду со своим шагом';
      lead.textContent = 'Ты выбрал: ' + gameFinale.action(journeyState.data) + '. Коснись золотой точки карты.';
      ritual.hidden = false;
      ritual.innerHTML = '<div class="star-map ' + (chapter.complete ? 'aligned' : '') + '"><span class="map-star" aria-hidden="true">✦</span><span class="map-link" aria-hidden="true"></span>'
        + '<button type="button" class="star-destination" data-align ' + (chapter.complete ? 'disabled' : '') + '>Мой шаг</button></div>';
    }
    feedback.textContent = active === 0 ? mirrorChamber.hint(chapter.angles) : chapter.complete ? 'Зажжён огонь ' + definitions[active].seal + '.' : '';
    next.disabled = !chapter.complete;
    next.textContent = 'Принять огонь';
  }

  function syncAtmosphere() {
    mirrorChamber.sync(); bridgeWind.sync(); moonGarden.sync(); finalAtmosphere.sync();
  }
  function customAnswer(chapter) {
    return (active === 3 && chapter.step === 1 && chapter.answers[1] === 4) || (active === 4 && chapter.step === 0 && chapter.answers[0] === 5);
  }
  function renderHeart() {
    const state = journeyState.data;
    title.textContent = 'Сердце храма'; card.dataset.chapter = 'heart'; card.dataset.view = state.ending ? 'scroll' : 'ritual';
    card.style.setProperty('--chapter-art', 'url(scene8.webp)');
    options.replaceChildren(); ritual.replaceChildren(); ritual.hidden = false; previous.hidden = false; previous.textContent = 'К звезде';
    progress.textContent = state.ending ? 'Эзотерический разбор' : 'Шесть огней пробуждены'; question.textContent = state.ending ? 'Твой свиток пути' : 'Прикоснись к хранителю';
    lead.textContent = state.ending ? 'Слова твоего путешествия собраны в небесную печать.' : 'На чешуе дракона проступает твоя звезда. Коснись хранителя, чтобы открыть свиток.';
    feedback.textContent = ''; next.disabled = false; next.textContent = 'На главный экран';
    if (!state.ending) {
      ritual.innerHTML = '<button type="button" data-awaken class="gold-button heart-touch">Коснуться хранителя</button>';
    } else {
      const scroll = document.createElement('div'); scroll.className = 'final-scroll';
      for (const text of gameFinale.reading(state).split('\n\n')) { const paragraph = document.createElement('p'); paragraph.textContent = text; scroll.append(paragraph); }
      ritual.append(scroll);
      const plan = document.createElement('p'); plan.className = 'personal-plan';
      plan.textContent = 'Напоминание: ' + gameFinale.reminders[state.chapters.observatory.answers[2]] + '.';
      if (state.chapters.forge.answers[1] === 4) plan.textContent += ' Твои слова из кузницы: ' + state.chapters.forge.note;
      ritual.append(plan);
      const exports = document.createElement('div'); exports.className = 'scroll-actions';
      exports.innerHTML = '<button type="button" data-save-scroll>Сохранить свиток</button><button type="button" data-share-card>Поделиться образом</button><a href="https://t.me/nn_bessonova" target="_blank" rel="noopener">К Наталье</a>';
      ritual.append(exports);
    }
    syncAtmosphere();
  }
  function render() {
    if (active === 5) { renderHeart(); return; }
    const definition = definitions[active];
    const chapter = currentState();
    const questions = definition.questions();
    title.textContent = definition.title;
    card.dataset.chapter = definition.key;
    card.dataset.view = chapter.step < questions.length ? 'question' : chapter.step === questions.length ? 'ritual' : 'reward';
    card.style.setProperty('--chapter-art', 'url(scene' + (active + 3) + '.webp)');
    options.replaceChildren();
    ritual.replaceChildren();
    ritual.hidden = true;
    lead.textContent = '';
    feedback.textContent = '';
    previous.hidden = chapter.step === 0;
    if (chapter.step < questions.length) {
      const item = questions[chapter.step];
      progress.textContent = 'Вопрос ' + (chapter.step + 1) + ' из ' + questions.length;
      question.textContent = item.text;
      item.choices.forEach((text, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'chapter-choice';
        button.dataset.choice = index;
        button.setAttribute('aria-pressed', String(chapter.answers[chapter.step] === index));
        const label = document.createElement('span');
        label.textContent = text;
        button.append(label);
        if (item.descriptions) {
          const description = document.createElement('small');
          description.textContent = item.descriptions[index];
          button.append(description);
        }
        options.append(button);
      });
      if (customAnswer(chapter)) {
        const label = document.createElement('label'); label.className = 'custom-note'; label.textContent = 'Твои слова';
        const input = document.createElement('textarea'); input.dataset.personalNote = ''; input.maxLength = 140; input.rows = 3; input.value = chapter.note; input.placeholder = 'До 140 знаков'; label.append(input); options.append(label);
      }
      next.disabled = chapter.answers[chapter.step] === null || (customAnswer(chapter) && !chapter.note.trim());
      next.textContent = 'Продолжить';
    } else if (chapter.step === questions.length) {
      progress.textContent = 'Испытание хранителя';
      renderRitual(chapter);
    } else {
      progress.textContent = 'Огонь ' + definition.seal;
      question.textContent = 'Часть печати пробуждена';
      lead.textContent = definition.reflection(chapter.answers);
      const seals = 1 + Object.values(journeyState.data.chapters).filter(item => item.complete).length;
      ritual.hidden = false;
      ritual.innerHTML = '<div class="collected-seals" role="img" aria-label="Зажжено огней '
        + seals + ' из 6">' + Array.from({ length: 6 }, (_, index) =>
          '<span class="' + (index < seals ? 'lit' : '') + '"></span>').join('') + '</div>';
      next.disabled = false;
      next.textContent = definition.nextLabel;
      previous.textContent = 'К испытанию';
    }
    if (chapter.step <= questions.length) previous.textContent = 'Назад';
    syncAtmosphere();
  }

  options.addEventListener('click', event => {
    const button = event.target.closest('[data-choice]');
    if (!button) return;
    if (active === 5) return;
    const chapter = currentState();
    const value = Number(button.dataset.choice);
    if (chapter.answers[chapter.step] !== value) clearRitual(chapter);
    chapter.answers[chapter.step] = value;
    journeyState.save();
    render();
    if (active === 1) bridgeWind.gust();
    if (active === 2) moonGarden.respond();
    options.querySelector('[data-choice="' + value + '"]').focus({ preventScroll: true });
  });

  options.addEventListener('input', event => {
    if (!event.target.matches('[data-personal-note]') || active < 3 || active > 4) return;
    const chapter = currentState(); chapter.note = [...event.target.value].slice(0, 140).join('');
    clearRitual(chapter); journeyState.save(); next.disabled = !chapter.note.trim();
  });
  ritual.addEventListener('click', async event => {
    if (active === 5) {
      if (event.target.closest('[data-awaken]')) { journeyState.data.ending = true; journeyState.save(); finalAtmosphere.respond(); render(); gameSound.setScene('ending'); question.focus(); }
      if (event.target.closest('[data-save-scroll]')) { gameFinale.save(journeyState.data); feedback.textContent = 'Свиток подготовлен для сохранения.'; }
      const share = event.target.closest('[data-share-card]');
      if (share && !share.disabled) { share.disabled = true; try { await gameFinale.share(journeyState.data); } catch (error) { if (error.name !== 'AbortError') feedback.textContent = 'Не удалось сохранить образ. Попробуй ещё раз.'; } finally { share.disabled = false; } }
      return;
    }
    const chapter = currentState();
    const mirror = event.target.closest('[data-mirror]');
    const assist = event.target.closest('[data-mirror-hint]');
    const stone = event.target.closest('[data-stone]');
    const water = event.target.closest('[data-water]');
    let fromAngle;
    let turnedIndex = -1;
    if (event.target.closest('[data-heat]') && active === 3 && chapter.heat < 3) {
      chapter.heat++; chapter.complete = chapter.heat === 3; finalAtmosphere.respond();
    } else if (event.target.closest('[data-align]') && active === 4) {
      chapter.aligned = true; chapter.complete = true; finalAtmosphere.respond();
    } else if (mirror || assist) {
      const index = mirror ? Number(mirror.dataset.mirror) : mirrorChamber.nextMirror(chapter.angles);
      if (index < 0) return;
      turnedIndex = index;
      fromAngle = mirrorChamber.orientations[chapter.angles[index]];
      chapter.angles[index] = assist ? mirrorChamber.solution[index] : (chapter.angles[index] + 1) % 3;
      chapter.complete = mirrorChamber.trace(chapter.angles).complete;
    } else if (stone && Number(stone.dataset.stone) === chapter.stones) {
      chapter.stones++;
      chapter.complete = chapter.stones === 3;
    } else if (water && !chapter.complete) {
      chapter.complete = true;
    } else {
      return;
    }
    journeyState.save();
    render();
    if (stone) bridgeWind.gust();
    if (water) moonGarden.respond('bloom');
    if (turnedIndex >= 0) {
      const surface = ritual.querySelector('.optical-mirror[data-mirror="' + turnedIndex + '"] .mirror-surface');
      surface.style.setProperty('--from-angle', fromAngle + 'deg');
      surface.classList.add('turning');
    }
    if (chapter.complete) next.focus({ preventScroll: true });
    else if (mirror) {
      const selector = mirror.classList.contains('mirror-turn-control') ? '.mirror-turn-control' : '.optical-mirror';
      ritual.querySelector(selector + '[data-mirror="' + turnedIndex + '"]').focus({ preventScroll: true });
    }
    else if (assist) ritual.querySelector('[data-mirror-hint]').focus({ preventScroll: true });
    else if (active === 3) ritual.querySelector('[data-heat]')?.focus({ preventScroll: true });
    else ritual.querySelector('.waiting')?.focus({ preventScroll: true });
  });
  previous.onclick = () => {
    if (active === 5) { advance(7); return; }
    const chapter = currentState();
    chapter.step = Math.max(0, chapter.step - 1);
    journeyState.save();
    render();
    question.focus();
  };
  next.onclick = () => {
    if (active === 5) { goHome(); return; }
    const chapter = currentState();
    const count = definitions[active].questions().length;
    if (next.disabled) return;
    if (chapter.step > count) {
      advance(active + 4);
      return;
    }
    chapter.step++;
    journeyState.save();
    render();
    question.focus();
  };
  return {
    enter(page, onAdvance, onHome) {
      active = page - 3;
      advance = onAdvance;
      goHome = onHome;
      render();
    }
  };
})();
