/* One optical model drives the visible beam, the hints and the completion check.
 * Coordinates are percentages of a square optical plane. Rendering adapts them
 * to the board size, preserving the 45-degree mirrors on every screen. */
const mirrorChamber = (() => {
  const mirrors = [{ x: 74, y: 79 }, { x: 74, y: 23 }, { x: 27, y: 23 }];
  const source = { x: 9, y: 79 };
  const star = { x: 27, y: 61 };
  const solution = [1, 2, 1];
  const orientations = [90, -45, 45];
  const orientationLabels = ['вертикально', 'наклон влево', 'наклон вправо'];
  const card = document.querySelector('#chapter-card');
  const atmosphere = document.querySelector('#mirror-atmosphere');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frameId = 0;
  let lastFrame = -Infinity;
  const reflection = new Image();
  reflection.onload = sync;
  reflection.src = 'scene3.webp';

  function trace(angles) {
    let position = source;
    let direction = { x: 1, y: 0 };
    let previous = -1;
    const segments = [];
    const reached = [];
    for (let bounce = 0; bounce < 12; bounce++) {
      const edgeDistance = direction.x > 0 ? (95 - position.x) / direction.x
        : direction.x < 0 ? (5 - position.x) / direction.x
          : direction.y > 0 ? (94 - position.y) / direction.y : (6 - position.y) / direction.y;
      let distance = edgeDistance;
      let hit = -1;
      for (let index = 0; index < mirrors.length + 2; index++) {
        if (index === previous) continue;
        const candidate = index < 3 ? mirrors[index] : index === 3 ? star : source;
        const dx = candidate.x - position.x, dy = candidate.y - position.y;
        const forward = dx * direction.x + dy * direction.y;
        const sideways = dx * direction.y - dy * direction.x;
        if (forward > 0.001 && Math.abs(sideways) < 0.001 && forward < distance) {
          distance = forward; hit = index;
        }
      }
      const end = { x: position.x + direction.x * distance, y: position.y + direction.y * distance };
      segments.push({ from: position, to: end });
      if (hit === 3) return { segments, reached, complete: true, end: 'star' };
      if (hit < 0 || hit === 4) return { segments, reached, complete: false, end: hit === 4 ? 'source' : 'wall' };
      reached.push(hit);
      position = mirrors[hit]; previous = hit;
      const { x, y } = direction;
      direction = angles[hit] === 0 ? { x: -x, y }
        : angles[hit] === 1 ? { x: -y, y: -x } : { x: y, y: x };
    }
    return { segments, reached, complete: false, end: 'loop' };
  }
  function nextMirror(angles) { return angles.findIndex((angle, index) => angle !== solution[index]); }
  function hint(angles) {
    if (trace(angles).complete) return 'Звезда зажглась! Свет прошёл через все три зеркала.';
    return [
      'Поверни зеркало 1, чтобы свет пошёл вверх к зеркалу 2.',
      'Теперь поверни зеркало 2. Свет должен пойти влево к зеркалу 3.',
      'Осталось зеркало 3. Направь свет вниз, к звезде.'
    ][nextMirror(angles)];
  }

  function prepare(canvas, logicalWidth, logicalHeight) {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const width = Math.round(bounds.width * dpr), height = Math.round(bounds.height * dpr);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const context = canvas.getContext('2d');
    context.setTransform(width / logicalWidth, 0, 0, height / logicalHeight, 0, 0);
    context.clearRect(0, 0, logicalWidth, logicalHeight);
    return context;
  }
  function glow(context, x, y, radius, color) {
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color); gradient.addColorStop(1, 'transparent');
    context.fillStyle = gradient; context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function drawAtmosphere(time) {
    const pen = prepare(atmosphere, 1024, 1536);
    if (!pen) return;
    pen.globalCompositeOperation = 'screen';
    // Broad moving caustics are clipped to the three painted mirror interiors.
    for (const [index, [x, y, rx, ry]] of [[215, 511, 95, 190], [518, 486, 106, 208], [841, 495, 82, 166]].entries()) {
      pen.save(); pen.beginPath(); pen.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); pen.clip();
      // The reflections themselves ripple while the surrounding frames stay fixed.
      if (reflection.complete && reflection.naturalWidth) {
        pen.globalCompositeOperation = 'source-over';
        const left = x - rx - 12, width = rx * 2 + 24;
        for (let row = y - ry; row < y + ry; row += 10) {
          const displacement = Math.sin(row * .025 + time * .95 + index * 1.8) * 6;
          pen.drawImage(reflection, left, row, width, 11, left + displacement, row, width, 11);
        }
        pen.globalCompositeOperation = 'screen';
      }
      const phase = time * (0.32 + index * 0.04) + index * 1.7;
      const colors = ['rgba(255,193,76,.58)', 'rgba(125,170,255,.55)', 'rgba(207,200,255,.48)'];
      glow(pen, x + Math.sin(phase) * rx * .65, y + Math.cos(phase * .7) * ry * .5, ry * .83, colors[index]);
      for (let band = 0; band < 4; band++) {
        const by = y - ry + ((time * 48 + band * ry * .64 + index * 70) % (ry * 2.5));
        pen.beginPath(); pen.moveTo(x - rx, by);
        pen.bezierCurveTo(x - rx * .3, by + Math.sin(phase + band) * 55, x + rx * .3, by - 40, x + rx, by - 5);
        pen.strokeStyle = index === 0 ? 'rgba(255,225,164,.48)' : 'rgba(220,227,255,.43)';
        pen.lineWidth = 7; pen.shadowColor = '#e5d7ff'; pen.shadowBlur = 13; pen.stroke();
      }
      for (let dust = 0; dust < 17; dust++) {
        const a = dust * 2.399 + phase * .35;
        const r = Math.sqrt((dust + 1) / 18);
        const px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r;
        pen.globalAlpha = .45 + .4 * Math.sin(dust + time * 1.6) ** 2;
        pen.fillStyle = '#fff2cd'; pen.beginPath(); pen.arc(px, py, dust % 4 === 0 ? 2.8 : 1.4, 0, Math.PI * 2); pen.fill();
      }
      pen.restore();
    }
    // The existing ray in the artwork carries visible travelling light.
    pen.shadowBlur = 18; pen.shadowColor = '#ffc66f';
    for (let i = 0; i < 6; i++) {
      const p = (time * .14 + i / 6) % 1;
      const x = 195 + p * 655, y = 580 - p * 145;
      glow(pen, x, y, 17, 'rgba(255,222,145,.9)');
      pen.fillStyle = '#fff4cc'; pen.beginPath(); pen.arc(x, y, 3, 0, Math.PI * 2); pen.fill();
    }
    pen.shadowBlur = 0;
    for (let i = 0; i < 28; i++) {
      const x = (i * 193.7 + Math.sin(time * .35 + i) * 25) % 1024;
      const y = 840 - ((time * (19 + i % 7) + i * 49) % 790);
      glow(pen, x, y, i % 5 === 0 ? 12 : 5, 'rgba(255,211,137,' + (.3 + .35 * Math.sin(time + i) ** 2) + ')');
    }
    pen.globalCompositeOperation = 'source-over';
  }
  function drawBoard(canvas, angles, time) {
    const pen = prepare(canvas, 100, 100);
    if (!pen) return;
    const result = trace(angles);
    const route = [source, ...mirrors, star];
    pen.lineCap = 'round'; pen.lineJoin = 'round';
    // A restrained dotted guide describes the entire required route.
    pen.strokeStyle = 'rgba(189,211,246,.43)'; pen.lineWidth = .4; pen.setLineDash([1.2, 1.8]);
    pen.lineDashOffset = -time * 2;
    pen.beginPath(); route.forEach((point, index) => index ? pen.lineTo(point.x, point.y) : pen.moveTo(point.x, point.y)); pen.stroke();
    pen.setLineDash([]);
    for (const segment of result.segments) {
      pen.beginPath(); pen.moveTo(segment.from.x, segment.from.y); pen.lineTo(segment.to.x, segment.to.y);
      pen.strokeStyle = 'rgba(255,178,65,.2)'; pen.lineWidth = 2.8; pen.stroke();
      pen.strokeStyle = '#ffcb68'; pen.lineWidth = .8; pen.stroke();
      pen.strokeStyle = '#fff6cb'; pen.lineWidth = .22; pen.stroke();
      const dx = segment.to.x - segment.from.x, dy = segment.to.y - segment.from.y;
      const length = Math.hypot(dx, dy);
      for (let particle = 0; particle < Math.ceil(length / 15); particle++) {
        const distance = (time * 21 + particle * 15) % length;
        const x = segment.from.x + dx * distance / length, y = segment.from.y + dy * distance / length;
        glow(pen, x, y, 2.5, 'rgba(255,232,158,.85)');
        pen.save(); pen.translate(x, y); pen.rotate(Math.atan2(dy, dx));
        pen.fillStyle = '#fff5cb'; pen.beginPath(); pen.moveTo(1.7, 0);
        pen.lineTo(-1.1, -1.05); pen.lineTo(-.5, 0); pen.lineTo(-1.1, 1.05);
        pen.closePath(); pen.fill(); pen.restore();
      }
    }
    glow(pen, source.x, source.y, 10 + Math.sin(time * 2) * 1.5, 'rgba(255,200,100,.7)');
    const orb = pen.createRadialGradient(source.x - 1, source.y - 1, 0, source.x, source.y, 3.1);
    orb.addColorStop(0, '#fff'); orb.addColorStop(.4, '#fff0b0'); orb.addColorStop(1, '#dd922b');
    pen.fillStyle = orb; pen.beginPath(); pen.arc(source.x, source.y, 3.1, 0, Math.PI * 2); pen.fill();
    if (result.complete) glow(pen, star.x, star.y, 18 + Math.sin(time * 2.5) * 2, 'rgba(255,210,111,.8)');
    pen.save(); pen.translate(star.x, star.y); pen.rotate(result.complete ? time * .16 : 0);
    pen.fillStyle = result.complete ? '#fff1b1' : '#71809f';
    pen.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 4, radius = i % 2 ? 1.7 : 6;
      i ? pen.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius) : pen.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    pen.closePath(); pen.fill(); pen.restore();
    if (!result.complete && result.end !== 'source') {
      const last = result.segments.at(-1).to;
      glow(pen, last.x, last.y, 4, 'rgba(229,161,96,.65)');
    }
  }
  function isActive() { return !card.hidden && card.dataset.chapter === 'mirrors' && !document.querySelector('#journey').hidden; }
  function draw(milliseconds) {
    const seconds = reduced.matches ? 1.2 : milliseconds / 1000;
    drawAtmosphere(seconds);
    const board = document.querySelector('#mirror-beam');
    if (board) drawBoard(board, journeyState.data.chapters.mirrors.angles, seconds);
  }
  function frame(milliseconds) {
    frameId = 0;
    if (!isActive() || document.hidden) return;
    if (milliseconds - lastFrame >= 1000 / 30) { draw(milliseconds); lastFrame = milliseconds; }
    frameId = requestAnimationFrame(frame);
  }
  function sync() {
    if (!isActive() || document.hidden) {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0; return;
    }
    draw(performance.now());
    if (!frameId && !reduced.matches) frameId = requestAnimationFrame(frame);
    if (reduced.matches && frameId) { cancelAnimationFrame(frameId); frameId = 0; }
  }
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener?.('change', sync);
  new ResizeObserver(sync).observe(card);
  return { trace, hint, nextMirror, sync, mirrors, source, star, solution, orientations, orientationLabels };
})();
