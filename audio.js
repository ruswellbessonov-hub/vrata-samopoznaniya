const gameSound = (() => {
  const voice = new Audio();
  const music = new Audio('voice-hall.mp3');
  const toggles = [...document.querySelectorAll('[data-sound-toggle]')];
  const replayButtons = [...document.querySelectorAll('[data-replay]')];
  const captions = [...document.querySelectorAll('[data-narration]')];
  const statuses = [...document.querySelectorAll('[data-audio-status]')];
  music.loop = true;
  music.preload = 'none';
  voice.preload = 'auto';
  voice.setAttribute('playsinline', '');
  music.setAttribute('playsinline', '');

  let enabled = false;
  let explicitlyMuted = false;
  let scene = 'welcome';
  let speaking = false;
  let playbackRequest = 0;
  let context;
  let musicGain;

  function setStatus(message = '') {
    for (const status of statuses) {
      status.textContent = message;
      status.hidden = !message;
    }
  }

  function updateControls() {
    for (const button of toggles) {
      const label = enabled ? 'Выключить звук' : 'Включить звук';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.setAttribute('aria-pressed', String(enabled));
    }
    for (const button of replayButtons) button.hidden = !enabled;
    for (const caption of captions) {
      caption.textContent = narrationTracks[scene].text;
    }
  }

  function adjustMusic() {
    const volume = enabled ? (speaking ? 0.16 : 0.28) : 0;
    if (musicGain) {
      musicGain.gain.cancelScheduledValues(context.currentTime);
      musicGain.gain.setTargetAtTime(volume, context.currentTime, 0.16);
    } else {
      music.volume = volume;
    }
  }

  function prepareAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!context && AudioContextClass) {
      context = new AudioContextClass();
      musicGain = context.createGain();
      musicGain.gain.value = 0;
      context.createMediaElementSource(music).connect(musicGain);
      musicGain.connect(context.destination);
      context.createMediaElementSource(voice).connect(context.destination);
    }
    if (context) {
      context.resume().catch(() => {
        setStatus('Нажмите кнопку воспроизведения, чтобы включить озвучку.');
      });
    }
    adjustMusic();
  }

  function playMusic() {
    music.play().catch(error => {
      if (enabled && error.name !== 'AbortError') {
        setStatus('Музыка недоступна. Попробуйте включить звук ещё раз.');
      }
    });
  }

  function stopNarration() {
    playbackRequest += 1;
    voice.pause();
    speaking = false;
    adjustMusic();
  }

  function playNarration() {
    stopNarration();
    if (!enabled || document.hidden) return;
    setStatus();
    const request = playbackRequest;
    speaking = true;
    adjustMusic();
    voice.src = narrationTracks[scene].file;
    voice.play().catch(error => {
      if (request !== playbackRequest || !enabled || error.name === 'AbortError') return;
      speaking = false;
      adjustMusic();
      setStatus(error.name === 'NotAllowedError'
        ? 'Нажмите кнопку воспроизведения, чтобы продолжить озвучку.'
        : 'Запись не загрузилась. Нажмите кнопку воспроизведения ещё раз.');
    });
  }

  function enable() {
    if (enabled) return;
    enabled = true;
    explicitlyMuted = false;
    prepareAudio();
    updateControls();
    // Both media elements are started within the user's tap.
    playMusic();
    playNarration();
  }

  function mute() {
    enabled = false;
    explicitlyMuted = true;
    stopNarration();
    music.pause();
    updateControls();
    setStatus();
  }

  function setScene(nextScene) {
    scene = nextScene;
    updateControls();
    playNarration();
  }

  for (const button of toggles) button.onclick = () => enabled ? mute() : enable();
  for (const button of replayButtons) {
    button.onclick = () => {
      prepareAudio();
      playMusic();
      playNarration();
    };
  }

  voice.addEventListener('ended', () => {
    if (!voice.ended) return;
    speaking = false;
    adjustMusic();
  });
  voice.addEventListener('error', () => {
    if (!enabled || !voice.error) return;
    stopNarration();
    setStatus('Запись не загрузилась. Нажмите кнопку воспроизведения ещё раз.');
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      voice.pause();
      music.pause();
      return;
    }
    if (!enabled) return;
    prepareAudio();
    playMusic();
    if (speaking) {
      const request = playbackRequest;
      voice.play().catch(error => {
        if (request !== playbackRequest || !enabled || error.name === 'AbortError') return;
        speaking = false;
        adjustMusic();
        setStatus('Нажмите кнопку воспроизведения, чтобы продолжить озвучку.');
      });
    }
  });

  updateControls();
  return {
    get isSpeaking() { return enabled && speaking && !voice.paused; },
    setScene,
    stopNarration,
    start() {
      if (!explicitlyMuted) enable();
    }
  };
})();
