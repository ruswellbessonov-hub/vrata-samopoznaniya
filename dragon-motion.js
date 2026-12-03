const dragonMotion = (() => {
  const canvas = document.querySelector('#dragon-art');
  const image = document.querySelector('#art');
  const card = document.querySelector('#card');
  const context = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!context) return null;

  const width = 557;
  const height = 940;
  const columns = 16;
  const rows = 12;
  const scenes = [
    {
      file: 'scene0.webp',
      head: [0.66, 0.13, 0.18, 0.09], chest: [0.47, 0.10, 0.31, 0.13],
      leftWing: [0.18, 0.08, 0.25, 0.12], rightWing: [0.90, 0.12, 0.18, 0.11],
      headPivot: [0.55, 0.085], leftPivot: [0.45, 0.12], rightPivot: [0.75, 0.14],
      eye: [0.655, 0.115], eyeColor: [255, 168, 51], lidColor: '#80501e',
      bottomEdge: 0.225, protectedRegion: [-1, -1, 0.1, 0.1]
    },
    {
      file: 'observatory.webp',
      head: [0.49, 0.14, 0.15, 0.08], chest: [0.27, 0.11, 0.22, 0.12],
      leftWing: [0.12, 0.06, 0.16, 0.10], rightWing: [0.34, 0.04, 0.20, 0.08],
      headPivot: [0.35, 0.085], leftPivot: [0.24, 0.13], rightPivot: [0.25, 0.13],
      eye: [0.491, 0.128], eyeColor: [84, 169, 255], lidColor: '#192131',
      bottomEdge: 0.195, protectedRegion: [-1, -1, 0.1, 0.1]
    },
    {
      file: 'scene2.webp',
      head: [0.60, 0.205, 0.18, 0.095], chest: [0.35, 0.30, 0.26, 0.15],
      leftWing: [0.14, 0.31, 0.20, 0.16], rightWing: [0.79, 0.32, 0.24, 0.14],
      headPivot: [0.43, 0.25], leftPivot: [0.31, 0.25], rightPivot: [0.56, 0.255],
      eye: [0.594, 0.1925], eyeColor: [255, 145, 36], lidColor: '#6f3917',
      bottomEdge: 0.402, protectedRegion: [0.52, 0.36, 0.15, 0.10]
    }
  ];
  let scene = 0;
  let lastFrame = -Infinity;
  let startedAt;
  let speech = 0;

  function influence(point, region) {
    const x = (point.x / width - region[0]) / region[2];
    const y = (point.y / height - region[1]) / region[3];
    return Math.exp(-(x * x + y * y) * 2.6);
  }

  function smoothStep(start, end, value) {
    const progress = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return progress * progress * (3 - 2 * progress);
  }

  function rotationOffset(point, pivot, angle) {
    const x = point.x - pivot[0] * width;
    const y = point.y - pivot[1] * height;
    return {
      x: x * (Math.cos(angle) - 1) - y * Math.sin(angle),
      y: x * Math.sin(angle) + y * (Math.cos(angle) - 1)
    };
  }

  function movePoint(point, motion, current) {
    const headWeight = influence(point, current.head);
    const chestWeight = influence(point, current.chest);
    const headMove = rotationOffset(point, current.headPivot, motion.head * 0.20);
    const leftMove = rotationOffset(point, current.leftPivot, motion.wings * 0.16);
    const rightMove = rotationOffset(point, current.rightPivot, motion.wings * -0.16);
    const horizontalEdge = smoothStep(0, 0.04, point.x / width)
      * smoothStep(0, 0.04, 1 - point.x / width);
    const boundary = horizontalEdge * smoothStep(0, 0.02, point.y / height)
      * (1 - smoothStep(current.bottomEdge - 0.025, current.bottomEdge, point.y / height))
      * (1 - influence(point, current.protectedRegion));
    const chestX = (point.x - current.chest[0] * width) * 0.07;
    const chestY = (point.y - current.chest[1] * height) * 0.07 - 4.5;
    return {
      x: point.x + boundary * (
        headMove.x * headWeight + chestX * chestWeight * motion.breath
        + leftMove.x * influence(point, current.leftWing)
        + rightMove.x * influence(point, current.rightWing)),
      y: point.y + boundary * (
        (headMove.y + motion.breath * 3) * headWeight + chestY * chestWeight * motion.breath
        + leftMove.y * influence(point, current.leftWing)
        + rightMove.y * influence(point, current.rightWing))
    };
  }

  function drawTriangle(source, destination) {
    const sourceX1 = source[1].x - source[0].x;
    const sourceY1 = source[1].y - source[0].y;
    const sourceX2 = source[2].x - source[0].x;
    const sourceY2 = source[2].y - source[0].y;
    const targetX1 = destination[1].x - destination[0].x;
    const targetY1 = destination[1].y - destination[0].y;
    const targetX2 = destination[2].x - destination[0].x;
    const targetY2 = destination[2].y - destination[0].y;
    const inverse = 1 / (sourceX1 * sourceY2 - sourceX2 * sourceY1);
    const a = (targetX1 * sourceY2 - targetX2 * sourceY1) * inverse;
    const b = (targetY1 * sourceY2 - targetY2 * sourceY1) * inverse;
    const c = (targetX2 * sourceX1 - targetX1 * sourceX2) * inverse;
    const d = (targetY2 * sourceX1 - targetY1 * sourceX2) * inverse;
    const center = {
      x: (destination[0].x + destination[1].x + destination[2].x) / 3,
      y: (destination[0].y + destination[1].y + destination[2].y) / 3
    };
    context.save();
    context.beginPath();
    destination.forEach((point, index) => {
      const length = Math.hypot(point.x - center.x, point.y - center.y);
      const x = point.x + (point.x - center.x) * 0.45 / length;
      const y = point.y + (point.y - center.y) * 0.45 / length;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.clip();
    context.transform(a, b, c, d,
      destination[0].x - a * source[0].x - c * source[0].y,
      destination[0].y - b * source[0].x - d * source[0].y);
    context.drawImage(image, 0, 0, width, height);
    context.restore();
  }

  function setScene(nextScene) {
    scene = nextScene;
    canvas.hidden = true;
    startedAt = undefined;
    lastFrame = -Infinity;
    speech = 0;
  }

  function draw(milliseconds, isSpeaking) {
    const current = scenes[scene];
    if (reducedMotion.matches || milliseconds - lastFrame < 1000 / 24) return;
    if (!image.complete || !image.naturalWidth || image.getAttribute('src') !== current.file) return;
    if (startedAt === undefined) startedAt = milliseconds;
    lastFrame = milliseconds;
    const time = (milliseconds - startedAt) / 1000;
    const motion = {
      breath: Math.sin(time * Math.PI * 2 / 3.8),
      head: Math.sin(time * Math.PI * 2 / 5.4),
      wings: Math.sin(time * Math.PI * 2 / 4.6)
    };
    speech += ((isSpeaking ? 1 : 0) - speech) * 0.15;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    context.save();
    context.beginPath();
    context.rect(0, 0, width, current.bottomEdge * height);
    context.clip();
    context.drawImage(image, 0, 0, width, height);

    const points = [];
    const moved = [];
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        const point = { x: column * width / columns, y: row * current.bottomEdge * height / rows };
        points.push(point);
        moved.push(movePoint(point, motion, current));
      }
    }
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const topLeft = row * (columns + 1) + column;
        const topRight = topLeft + 1;
        const bottomLeft = topLeft + columns + 1;
        const bottomRight = bottomLeft + 1;
        drawTriangle([points[topLeft], points[topRight], points[bottomLeft]],
          [moved[topLeft], moved[topRight], moved[bottomLeft]]);
        drawTriangle([points[bottomRight], points[bottomLeft], points[topRight]],
          [moved[bottomRight], moved[bottomLeft], moved[topRight]]);
      }
    }
    const eye = movePoint({ x: current.eye[0] * width, y: current.eye[1] * height }, motion, current);
    const blinkPhase = (time + 4) % 6.2;
    const blink = blinkPhase > 5.9 ? Math.sin((blinkPhase - 5.9) / 0.3 * Math.PI) ** 2 : 0;
    const glow = context.createRadialGradient(eye.x, eye.y, 0, eye.x, eye.y, 11);
    glow.addColorStop(0, 'rgba(' + current.eyeColor.join(',') + ',' + (0.12 + speech * 0.42) * (1 - blink) + ')');
    glow.addColorStop(1, 'transparent');
    context.fillStyle = glow;
    context.fillRect(eye.x - 11, eye.y - 11, 22, 22);
    if (blink > 0) {
      context.strokeStyle = current.lidColor;
      context.lineCap = 'round';
      context.lineWidth = 3.5 * blink;
      context.beginPath();
      context.moveTo(eye.x - 3.5, eye.y - 0.5);
      context.lineTo(eye.x + 3.5, eye.y + 0.5);
      context.stroke();
    }
    context.restore();
    canvas.hidden = false;
  }

  new ResizeObserver(() => {
    if (!card.clientWidth || !card.clientHeight) return;
    canvas.hidden = true;
    lastFrame = -Infinity;
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(card.clientWidth * ratio);
    canvas.height = Math.round(card.clientHeight * ratio);
  }).observe(card);
  return { setScene, draw };
})();
