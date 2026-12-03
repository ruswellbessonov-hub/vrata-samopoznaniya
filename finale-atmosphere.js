const finalAtmosphere = (() => {
  const canvas = document.querySelector('#finale-atmosphere'), card = document.querySelector('#chapter-card');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frameId = 0, last = -Infinity, responseAt = -Infinity, startedAt, currentScene, speech = 0;
  const tau = Math.PI * 2;
  function active() { return !card.hidden && ['forge', 'observatory', 'heart'].includes(card.dataset.chapter) && !document.querySelector('#journey').hidden; }
  function glow(pen, x, y, radius, color) {
    const light = pen.createRadialGradient(x, y, 0, x, y, radius); light.addColorStop(0, color); light.addColorStop(1, 'transparent');
    pen.fillStyle = light; pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function draw(ms) {
    const box = canvas.getBoundingClientRect(); if (!box.width || !box.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const pen = canvas.getContext('2d'); pen.setTransform(w / 1024, 0, 0, h / 1536, 0, 0); pen.clearRect(0, 0, 1024, 1536);
    const scene = card.dataset.chapter;
    if (currentScene !== scene) {currentScene=scene;startedAt=ms;speech=0;}
    const t = reduced.matches ? 0 : (ms-startedAt) / 1000, response = reduced.matches ? 0 : Math.max(0, 1 - (ms - responseAt) / 1600);
    speech += ((typeof gameSound !== 'undefined' && gameSound.isSpeaking ? 1 : 0)-speech)*.14;
    if(scene==='observatory') livingTemple.drawSky(pen,t);
    if(scene==='heart') livingTemple.drawHeart(pen,t,speech);
    if (scene === 'forge') {
      pen.save(); pen.globalCompositeOperation = 'screen';
      glow(pen, 570, 748, 170 + response * 70, 'rgba(255,131,32,' + (.3 + Math.sin(t * 3) ** 2 * .2 + response * .35) + ')');
      for (let i = 0; i < 9; i++) {
        const x = 420 + i * 36, height = 50 + Math.sin(t * 5 + i * 2) * 21 + response * 55;
        pen.beginPath(); pen.moveTo(x - 11, 769);
        pen.bezierCurveTo(x + 24, 740, x - 25 + Math.sin(t * 6 + i) * 12, 769 - height, x + Math.sin(t * 4 + i) * 17, 754 - height);
        pen.bezierCurveTo(x + 30, 747 - height / 2, x + 5, 752, x + 14, 769);
        const fire = pen.createLinearGradient(0, 769 - height, 0, 769); fire.addColorStop(0, '#ffb73710'); fire.addColorStop(.4, '#ff9a27bb'); fire.addColorStop(1, '#fff3a9dc');
        pen.fillStyle = fire; pen.fill();
      }
      glow(pen, 555, 154, 25, 'rgba(85,170,255,' + (.3 + Math.sin(t) ** 2 * .3) + ')'); pen.restore();
    } else if (scene === 'heart') {
      const cx = 512, cy = scene === 'heart' ? 114 : 310, radius = scene === 'heart' ? 126 : 200;
      const seed = gameFinale.seed(journeyState.data), shift = seed % 360 * Math.PI / 180;
      const complete = scene === 'heart' || journeyState.data.chapters.observatory.complete;
      pen.save(); pen.translate(cx, cy); pen.rotate(t * .13 + shift);
      for (let ring = 0; ring < 3; ring++) {
        pen.strokeStyle = 'rgba(255,212,133,' + (.35 + ring * .12) + ')'; pen.lineWidth = 2;
        pen.beginPath(); pen.ellipse(0, 0, radius + ring * 24, (radius + ring * 24) * (.36 + ring * .12), t * .1 + ring, 0, tau); pen.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const angle = i * tau / 6, x = Math.cos(angle) * radius, y = Math.sin(angle) * radius;
        const lit = i < 5 || complete;
        if (lit) { glow(pen, x, y, 24 + Math.sin(t * 2 + i) * 5, 'rgba(255,213,122,.8)'); pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(x, y); pen.strokeStyle = '#f9d28a55'; pen.stroke(); }
        else { pen.beginPath(); pen.arc(x, y, 9, 0, tau); pen.strokeStyle = '#b7c8f299'; pen.stroke(); }
      }
      pen.restore(); glow(pen, cx, cy, 60 + response * 90, 'rgba(124,186,255,' + (.34 + .14 * Math.sin(t * 2) ** 2) + ')');
      if (scene === 'heart') {
        const forehead=livingTemple.heartPoint({x:520,y:265},t,speech);
        glow(pen, forehead.x, forehead.y, 55 + Math.sin(t * 1.5) * 12, 'rgba(255,221,139,' + (journeyState.data.ending ? .7 : .36) + ')');
        if (journeyState.data.ending) {
          const stars = gameFinale.constellation(journeyState.data).map(point=>livingTemple.heartPoint(point,t,speech)); pen.beginPath();
          stars.forEach((point,index) => index ? pen.lineTo(point.x,point.y) : pen.moveTo(point.x,point.y)); pen.strokeStyle='#ffe6b4bb'; pen.lineWidth=1.6; pen.stroke();
          for (const point of stars) glow(pen, point.x, point.y, 10 + Math.sin(t*2+point.x)*2, 'rgba(255,230,174,.85)');
        }
        for (const x of [430,608]) {const eye=livingTemple.heartPoint({x,y:342},t,speech);glow(pen,eye.x,eye.y,25,'rgba(94,159,255,'+(.34+speech*.26)*(1-livingTemple.blinkAmount(t))+')');}
        drawHeartStreams(pen,t);
      }
    }
    if(scene !== 'observatory') for (let i = 0; i < 46; i++) {
      const p = ((i * 43.1 + t * (scene === 'forge' ? 62 : 20)) % 790) / 790;
      const x = scene === 'forge' ? 560 + Math.sin(i * 2.4) * (80 + p * 230) + Math.sin(t + i) * 15 : (i * 173.7 + Math.sin(t * .5 + i) * 18) % 1024;
      const y = scene === 'forge' ? 775 - p * 460 : 880 - p * 850;
      pen.globalAlpha = Math.sin(p * Math.PI) * (.5 + .45 * Math.sin(t * 2 + i) ** 2);
      pen.fillStyle = i % 4 ? '#ffdfa2' : '#d7eaff'; pen.beginPath(); pen.arc(x, y, i % 7 === 0 ? 3.8 : 1.9, 0, tau); pen.fill();
    }
    pen.globalAlpha = 1;
  }
  function drawHeartStreams(pen,t) {
    for(const side of [-1,1]){
      pen.beginPath();
      for(let i=0;i<=42;i++){const p=i/42,x=512+side*Math.sin(p*Math.PI/2)*(235+45*Math.sin(p*5-t*1.3)),y=116+p*620;i?pen.lineTo(x,y):pen.moveTo(x,y)}
      pen.strokeStyle='rgba(255,215,132,.3)';pen.lineWidth=4;pen.stroke();
      for(let i=0;i<12;i++){const p=(t*.19+i/12)%1,x=512+side*Math.sin(p*Math.PI/2)*(235+45*Math.sin(p*5-t*1.3)),y=116+p*620;glow(pen,x,y,17,'rgba(255,223,151,.8)');}
    }
  }
  function frame(ms) { frameId = 0; if (!active() || document.hidden) return; if (ms - last >= 1000 / (card.dataset.chapter === 'heart' ? 24 : 30)) { draw(ms); last = ms; } frameId = requestAnimationFrame(frame); }
  function sync() {
    if (!active() || document.hidden) { if (frameId) cancelAnimationFrame(frameId); frameId = 0; return; }
    draw(performance.now()); if (!frameId && !reduced.matches) frameId = requestAnimationFrame(frame);
    if (reduced.matches && frameId) { cancelAnimationFrame(frameId); frameId = 0; }
  }
  function respond() { responseAt = performance.now(); sync(); }
  document.addEventListener('visibilitychange', sync); reduced.addEventListener?.('change', sync); new ResizeObserver(sync).observe(card);
  return { sync, respond };
})();
