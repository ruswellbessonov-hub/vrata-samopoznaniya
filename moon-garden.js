/* Living water and moonlight remain aligned with the painted garden.
 * The illustration stays fixed while its pool, mist and fireflies move. */
const moonGarden = (() => {
  const card = document.querySelector('#chapter-card');
  const canvas = document.querySelector('#garden-atmosphere');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reflection = new Image();
  let frameId = 0;
  let lastFrame = -Infinity;
  let responseAt = -Infinity;
  let responseKind = 'symbol';
  let mist;
  const tau = Math.PI * 2;
  const wrap = (value, range) => ((value % range) + range) % range;
  const noise = value => { const result = Math.sin(value * 127.1 + 31.7) * 43758.5453; return result - Math.floor(result); };
  function active() {
    return !card.hidden && card.dataset.chapter === 'garden' && !document.querySelector('#journey').hidden;
  }
  function glow(pen, x, y, radius, color) {
    const light = pen.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color); light.addColorStop(1, 'transparent');
    pen.fillStyle = light; pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function createMist() {
    const texture = document.createElement('canvas');
    texture.width = 360; texture.height = 100;
    const pen = texture.getContext('2d');
    for (let i = 0; i < 12; i++) {
      const x = 25 + i * 28, y = 50 + Math.sin(i * .9) * 12;
      glow(pen, x, y, 31 + noise(i) * 16, 'rgba(190,208,245,.25)');
    }
    return texture;
  }
  function prepare() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const width = Math.round(bounds.width * dpr), height = Math.round(bounds.height * dpr);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const pen = canvas.getContext('2d');
    pen.setTransform(width / 1024, 0, 0, height / 1536, 0, 0);
    pen.clearRect(0, 0, 1024, 1536);
    if (!mist) mist = createMist();
    return pen;
  }
  function drawWater(pen, time, response) {
    pen.save(); pen.beginPath(); pen.ellipse(557, 648, 418, 65, 0, 0, tau);
    // Leave the lotus petals sharp, with moving water passing behind them.
    pen.ellipse(590, 625, 58, 30, 0, 0, tau); pen.clip('evenodd');
    // Displace narrow rows of the actual water, keeping the carved rim still.
    if (reflection.complete && reflection.naturalWidth) {
      for (let row = 586; row < 716; row += 5) {
        const offset = Math.sin(row * .14 + time * 2.2) * 3.8 + Math.sin(row * .31 - time * 1.4) * 1.8;
        pen.drawImage(reflection, 125, row, 866, 6, 125 + offset, row, 866, 6);
      }
    }
    // The broken reflection of the moon drifts and shimmers on the surface.
    glow(pen, 738, 654, 85, 'rgba(170,207,255,.16)');
    for (let i = 0; i < 19; i++) {
      const progress = wrap(i / 19 + time * .075, 1);
      const y = 590 + progress * 118;
      const x = 736 + Math.sin(progress * 14 + time * 1.7) * 12;
      const half = 6 + progress * 45 + Math.sin(i + time) * 3;
      const alpha = (.23 + .38 * Math.sin(i * 1.7 + time * 2.6) ** 2) * Math.sin(progress * Math.PI);
      pen.beginPath(); pen.moveTo(x - half, y);
      pen.quadraticCurveTo(x, y + Math.sin(time + i) * 3, x + half, y);
      pen.strokeStyle = 'rgba(224,241,255,' + alpha + ')'; pen.lineWidth = 1.2 + progress * 1.8; pen.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const progress = wrap(time * .17 + i / 4, 1);
      const radius = 23 + progress * 343;
      pen.beginPath(); pen.ellipse(590, 649, radius, radius * .15, 0, 0, tau);
      pen.strokeStyle = 'rgba(216,231,255,' + ((1 - progress) * .52) + ')';
      pen.lineWidth = 1.8 - progress; pen.stroke();
    }
    if (response > 0) {
      const radius = 30 + (1 - response) * 430;
      pen.beginPath(); pen.ellipse(590, 649, radius, radius * .15, 0, 0, tau);
      pen.strokeStyle = 'rgba(255,230,173,' + response * .85 + ')'; pen.lineWidth = 3; pen.stroke();
    }
    pen.restore();
  }
  function drawMoonAndLotus(pen, time, response) {
    pen.save(); pen.globalCompositeOperation = 'screen';
    glow(pen, 738, 241, 116 + Math.sin(time * .8) * 7, 'rgba(184,210,255,' + (.18 + response * .16) + ')');
    glow(pen, 590, 629, 60 + Math.sin(time * 1.5) * 9 + response * 40, 'rgba(255,224,153,' + (.23 + .12 * Math.sin(time * 1.5) ** 2 + response * .38) + ')');
    for (const [x, y, radius] of [[225, 159, 32], [974, 368, 29], [259, 497, 20], [128, 610, 30]]) {
      glow(pen, x, y, radius, 'rgba(255,192,87,' + (.13 + Math.sin(time * 2.8 + x) ** 2 * .12) + ')');
    }
    pen.restore();
  }
  function drawMist(pen, time) {
    for (let layer = 0; layer < 4; layer++) {
      const width = layer === 0 ? 640 : 770;
      const x = wrap(time * (18 + layer * 6) + layer * 383, 1024 + width) - width;
      const y = layer === 0 ? 260 + Math.sin(time * .3) * 12 : 519 + layer * 28 + Math.sin(time * .4 + layer) * 9;
      pen.globalAlpha = layer === 0 ? .35 : .64;
      pen.drawImage(mist, x, y, width, layer === 0 ? 95 : 65);
    }
    pen.globalAlpha = 1;
  }
  function drawFireflies(pen, time, response) {
    for (let i = 0; i < 31; i++) {
      const cx = 135 + noise(i + 11) * 825, cy = 270 + noise(i + 45) * 449;
      const phase = time * (.65 + noise(i + 70) * .55) + i * 2.1;
      const x = cx + Math.cos(phase) * (18 + noise(i) * 39);
      const y = cy + Math.sin(phase * .73) * (14 + noise(i + 2) * 27);
      const light = .28 + .7 * Math.sin(time * 1.4 + i * 1.7) ** 2;
      glow(pen, x, y, 9 + light * 10, 'rgba(255,219,129,' + light * .7 + ')');
      pen.fillStyle = 'rgba(255,242,181,' + light + ')';
      pen.beginPath(); pen.arc(x, y, i % 6 === 0 ? 3.1 : 1.8, 0, tau); pen.fill();
    }
    for (let i = 0; i < 7; i++) {
      const progress = wrap(time * .037 + i / 7, 1);
      const x = 320 + noise(i + 6) * 600 + Math.sin(time * .8 + i) * 35;
      const y = 170 + progress * 560;
      pen.save(); pen.translate(x, y); pen.rotate(time * .7 + i);
      pen.scale(.4 + Math.abs(Math.cos(time + i)) * .6, 1);
      pen.beginPath(); pen.ellipse(0, 0, 4, 9, .3, 0, tau);
      pen.fillStyle = 'rgba(226,215,255,.67)'; pen.fill(); pen.restore();
    }
    if (response > 0 && responseKind === 'bloom') {
      for (let i = 0; i < 14; i++) {
        const age = 1 - response, spread = 25 + age * 160;
        const x = 590 + Math.sin(i * 2.4) * spread, y = 630 - age * (85 + noise(i) * 200);
        glow(pen, x, y, 13, 'rgba(255,231,165,' + response * .8 + ')');
      }
    }
  }
  function draw(milliseconds) {
    const pen = prepare(); if (!pen) return;
    const time = reduced.matches ? 1.6 : milliseconds / 1000;
    const response = reduced.matches ? 0 : Math.max(0, 1 - (milliseconds - responseAt) / 2300);
    drawWater(pen, time, response);
    drawMoonAndLotus(pen, time, response);
    drawMist(pen, time);
    drawFireflies(pen, time, response);
    pen.globalAlpha = 1;
  }
  function frame(milliseconds) {
    frameId = 0;
    if (!active() || document.hidden) return;
    if (milliseconds - lastFrame >= 1000 / 30) { draw(milliseconds); lastFrame = milliseconds; }
    frameId = requestAnimationFrame(frame);
  }
  function sync() {
    if (!active() || document.hidden) {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0; return;
    }
    draw(performance.now());
    if (!frameId && !reduced.matches) frameId = requestAnimationFrame(frame);
    if (reduced.matches && frameId) { cancelAnimationFrame(frameId); frameId = 0; }
  }
  function respond(kind = 'symbol') { responseKind = kind; responseAt = performance.now(); sync(); }
  reflection.onload = sync;
  reflection.src = 'scene5.webp';
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener?.('change', sync);
  new ResizeObserver(sync).observe(card);
  return { sync, respond };
})();
