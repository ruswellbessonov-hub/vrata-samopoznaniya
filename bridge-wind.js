/* Wind lives in the bridge illustration, above its stonework and below the UI.
 * All motion uses the same left-to-right current with separate depth speeds. */
const bridgeWind = (() => {
  const card = document.querySelector('#chapter-card');
  const canvas = document.querySelector('#bridge-atmosphere');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const textures = [];
  let frameId = 0;
  let lastFrame = -Infinity;
  let gustAt = -Infinity;
  const tau = Math.PI * 2;
  const wrap = (value, range) => ((value % range) + range) % range;
  const noise = value => { const result = Math.sin(value * 127.1 + 31.7) * 43758.5453; return result - Math.floor(result); };
  function active() {
    return !card.hidden && card.dataset.chapter === 'bridge' && !document.querySelector('#journey').hidden;
  }
  function createMist(seed) {
    const texture = document.createElement('canvas');
    texture.width = 320; texture.height = 110;
    const pen = texture.getContext('2d');
    for (let i = 0; i < 13; i++) {
      const x = 25 + i * 22, y = 55 + Math.sin(i * .7 + seed) * 13;
      const radius = 23 + noise(i + seed * 17) * 26;
      const glow = pen.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, 'rgba(207,227,255,.26)');
      glow.addColorStop(.4, 'rgba(190,216,248,.12)'); glow.addColorStop(1, 'transparent');
      pen.fillStyle = glow; pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    return texture;
  }
  function prepare() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const width = Math.round(box.width * dpr), height = Math.round(box.height * dpr);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const pen = canvas.getContext('2d');
    pen.setTransform(width / 1024, 0, 0, height / 1536, 0, 0);
    pen.clearRect(0, 0, 1024, 1536);
    if (!textures.length) for (let seed = 0; seed < 3; seed++) textures.push(createMist(seed));
    return pen;
  }
  function drawMist(pen, time, strength) {
    for (let layer = 0; layer < 7; layer++) {
      const near = layer >= 3;
      const width = near ? 650 + layer * 24 : 560;
      const x = wrap(time * (near ? 126 + layer * 7 : 43 + layer * 9) + layer * 293, 1024 + width) - width;
      const y = (near ? 340 + (layer - 3) * 82 : 235 + layer * 105) - x * .1 + Math.sin(time * .65 + layer) * 24;
      const height = near ? 140 : 100;
      pen.globalAlpha = Math.min(1, (near ? .9 : .4) * strength);
      pen.drawImage(textures[layer % textures.length], x, y, width, height);
    }
    pen.globalAlpha = 1;
  }
  function streamY(x, base, phase, amplitude) {
    return base - x * .12 + Math.sin(x * .007 + phase) * amplitude + Math.sin(x * .016 - phase * .6) * amplitude * .22;
  }
  function drawStreams(pen, time, strength) {
    for (let i = 0; i < 8; i++) {
      const length = 245 + noise(i + 8) * 330;
      const speed = 210 + noise(i + 34) * 130;
      const tip = wrap(time * speed + i * 199, 1100 + length) - 25;
      const base = 245 + i * 63;
      const phase = time * .9 + i * 1.6;
      const amplitude = 22 + noise(i + 13) * 32;
      const tail = tip - length;
      const light = pen.createLinearGradient(tail, 0, tip, 0);
      light.addColorStop(0, 'transparent');
      light.addColorStop(.23, 'rgba(204,226,255,' + (.18 * strength) + ')');
      light.addColorStop(.72, 'rgba(229,241,255,' + (.72 * strength) + ')');
      light.addColorStop(1, 'transparent');
      pen.beginPath();
      for (let part = 0; part <= 32; part++) {
        const x = tail + length * part / 32;
        const y = streamY(x, base, phase, amplitude);
        part ? pen.lineTo(x, y) : pen.moveTo(x, y);
      }
      pen.strokeStyle = light; pen.lineCap = 'round';
      pen.lineWidth = i % 3 === 0 ? 21 : 13;
      pen.globalAlpha = .18; pen.stroke();
      pen.lineWidth = i % 3 === 0 ? 4.8 : 2.8;
      pen.globalAlpha = 1; pen.stroke();
    }
    // Small open curls give the currents a tumbling, wind-like shape.
    for (let i = 0; i < 3; i++) {
      const cycle = wrap(time * .18 + i / 3, 1);
      const x = -180 + cycle * 1450;
      const y = 395 + i * 95 - x * .1;
      const fade = Math.sin(cycle * Math.PI) ** 2;
      pen.save(); pen.translate(x, y); pen.scale(1.7, .55);
      pen.beginPath();
      for (let part = 0; part <= 54; part++) {
        const progress = part / 54, angle = -Math.PI * .65 + progress * tau * 1.15;
        const radius = 4 + progress * 46;
        const px = Math.cos(angle) * radius, py = Math.sin(angle) * radius;
        part ? pen.lineTo(px, py) : pen.moveTo(px, py);
      }
      pen.lineWidth = 1.7; pen.strokeStyle = 'rgba(213,234,255,' + (fade * .38 * strength) + ')'; pen.stroke();
      pen.restore();
    }
  }
  function drawLeaves(pen, time, strength) {
    for (let i = 0; i < 19; i++) {
      const speed = 140 + noise(i + 71) * 145;
      const x = wrap(time * speed + noise(i + 21) * 1400, 1310) - 140;
      const y = 245 + noise(i + 41) * 450 - x * .13 + Math.sin(time * 1.5 + i) * (22 + noise(i) * 25);
      const size = 12 + noise(i + 19) * 13;
      const tumble = time * (2 + noise(i + 7) * 2.5) + i;
      pen.save(); pen.translate(x, y); pen.rotate(-.25 + Math.sin(tumble * .7) * .8);
      pen.scale(.25 + Math.abs(Math.cos(tumble)) * .75, 1);
      pen.globalAlpha = .7 + .25 * noise(i + 9);
      const gold = pen.createLinearGradient(-size, 0, size, 0);
      gold.addColorStop(0, '#95602e'); gold.addColorStop(.5, '#e2c481'); gold.addColorStop(1, '#b0813e');
      pen.fillStyle = gold; pen.beginPath(); pen.moveTo(-size, 0);
      pen.bezierCurveTo(-size * .35, -size * .68, size * .5, -size * .3, size, 0);
      pen.bezierCurveTo(size * .25, size * .48, -size * .55, size * .38, -size, 0);
      pen.fill(); pen.strokeStyle = '#f6dfac'; pen.lineWidth = .65;
      pen.beginPath(); pen.moveTo(-size * .6, 0); pen.quadraticCurveTo(0, -size * .04, size * .7, 0); pen.stroke();
      pen.restore();
    }
    // Fine fast specks make direction readable even between larger gusts.
    for (let i = 0; i < 37; i++) {
      const x = wrap(time * (245 + i * 3) + i * 113, 1200) - 90;
      const y = 190 + noise(i + 91) * 620 - x * .12 + Math.sin(time + i) * 15;
      pen.beginPath(); pen.moveTo(x - 9 - i % 5, y + 1.2); pen.lineTo(x, y);
      pen.strokeStyle = i % 3 ? 'rgba(219,237,255,' + (.45 * strength) + ')' : 'rgba(255,222,158,' + (.7 * strength) + ')';
      pen.lineWidth = i % 4 === 0 ? 2 : 1; pen.stroke();
    }
  }
  function draw(milliseconds) {
    const pen = prepare();
    if (!pen) return;
    const time = reduced.matches ? 1.8 : milliseconds / 1000;
    const response = reduced.matches ? 0 : Math.max(0, 1 - (milliseconds - gustAt) / 1600);
    const strength = .78 + .22 * Math.sin(time * 1.15) ** 2 + response * .35;
    drawMist(pen, time, strength);
    drawStreams(pen, time, strength);
    drawLeaves(pen, time, strength);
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
  function gust() { gustAt = performance.now(); sync(); }
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener?.('change', sync);
  new ResizeObserver(sync).observe(card);
  return { sync, gust };
})();
