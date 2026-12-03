/* Animate the painted celestial vault and dragon, while the masonry stays fixed. */
const livingTemple = (() => {
  const images = {}, discs = {};
  const width = 1024, height = 1536, columns = 14, rows = 14, meshBottom = 900;
  const tau = Math.PI * 2;
  for (const [key, file] of Object.entries({heart:'scene8.webp', sky:'observatory-sky.webp', room:'observatory-room.webp'})) {
    const image = new Image();
    image.onload = () => requestAnimationFrame(() => { if (typeof finalAtmosphere !== 'undefined') finalAtmosphere.sync(); });
    image.src = file; images[key] = image;
  }
  function ready(image) { return image.complete && image.naturalWidth > 0; }
  function disc(key, image, crop) {
    if (discs[key]) return discs[key];
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 768;
    const pen = canvas.getContext('2d');
    if (crop) pen.drawImage(image, ...crop, 0, 0, 768, 768);
    else pen.drawImage(image, 0, 0, 768, 768);
    pen.globalCompositeOperation = 'destination-in';
    const edge = pen.createRadialGradient(384,384,336,384,384,384);
    edge.addColorStop(0,'#000'); edge.addColorStop(.65,'#000c'); edge.addColorStop(1,'transparent');
    pen.fillStyle=edge; pen.fillRect(0,0,768,768);
    discs[key]=canvas; return canvas;
  }
  function drawDisc(pen, texture, cx,cy,rx,ry,angle) {
    pen.save(); pen.translate(cx,cy); pen.scale(rx/384,ry/384); pen.rotate(angle);
    pen.drawImage(texture,-384,-384); pen.restore();
  }
  function skyAngle(seconds) { return seconds * tau / 68; }
  function drawSky(pen, seconds) {
    const available = ready(images.sky) && ready(images.room);
    document.querySelector('#chapter-card').classList.toggle('sky-ready', available);
    if (!available) return false;
    pen.drawImage(images.room,0,0,width,height);
    drawDisc(pen,disc('sky',images.sky),512,242,504,321,skyAngle(seconds));
    // The lower star window is another moving celestial face, not moving masonry.
    drawDisc(pen,disc('window',images.room,[334,538,356,356]),512,716,176,176,-seconds*tau/100);
    return true;
  }
  function smooth(a,b,value) { const p=Math.max(0,Math.min(1,(value-a)/(b-a)));return p*p*(3-2*p); }
  function influence(point,cx,cy,rx,ry) { return Math.exp(-2.2*(((point.x-cx)/rx)**2+((point.y-cy)/ry)**2)); }
  function heartPoint(point, seconds, speech=0) {
    const boundary=smooth(0,95,point.x)*smooth(0,95,width-point.x)*smooth(0,65,point.y)*(1-smooth(765,meshBottom,point.y));
    const head=influence(point,512,365,350,265),chest=influence(point,512,640,340,175);
    const breath=Math.sin(seconds*tau/3.9),angle=Math.sin(seconds*tau/6.1)*.067;
    const dx=point.x-512,dy=point.y-615;
    return {
      x:point.x+boundary*(head*(dx*(Math.cos(angle)-1)-dy*Math.sin(angle))+chest*dx*.037*breath),
      y:point.y+boundary*(head*(dx*Math.sin(angle)+dy*(Math.cos(angle)-1)+breath*5)+chest*(-9*breath-speech*2))
    };
  }
  const sourcePoints=[];
  for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++)sourcePoints.push({x:col*width/columns,y:row*meshBottom/rows});
  function triangle(pen,source,target) {
    const sx1=source[1].x-source[0].x,sy1=source[1].y-source[0].y,sx2=source[2].x-source[0].x,sy2=source[2].y-source[0].y;
    const tx1=target[1].x-target[0].x,ty1=target[1].y-target[0].y,tx2=target[2].x-target[0].x,ty2=target[2].y-target[0].y;
    const inv=1/(sx1*sy2-sx2*sy1),a=(tx1*sy2-tx2*sy1)*inv,b=(ty1*sy2-ty2*sy1)*inv,c=(tx2*sx1-tx1*sx2)*inv,d=(ty2*sx1-ty1*sx2)*inv;
    const cx=(target[0].x+target[1].x+target[2].x)/3,cy=(target[0].y+target[1].y+target[2].y)/3;
    pen.save();pen.beginPath();
    target.forEach((point,index)=>{const length=Math.hypot(point.x-cx,point.y-cy),x=point.x+(point.x-cx)*.65/length,y=point.y+(point.y-cy)*.65/length;index?pen.lineTo(x,y):pen.moveTo(x,y)});
    pen.closePath();pen.clip();
    pen.transform(a,b,c,d,target[0].x-a*source[0].x-c*source[0].y,target[0].y-b*source[0].x-d*source[0].y);
    pen.drawImage(images.heart,0,0,width,height);pen.restore();
  }
  function blinkAmount(seconds) {
    const phase=(seconds+2.7)%5.2;
    return phase>4.9?Math.sin((phase-4.9)/.3*Math.PI)**2:0;
  }
  function drawHeart(pen,seconds,speech=0) {
    if (!ready(images.heart)) return false;
    pen.save();pen.beginPath();pen.rect(0,0,width,meshBottom);pen.clip();
    pen.drawImage(images.heart,0,0,width,height);
    const moved=sourcePoints.map(point=>heartPoint(point,seconds,speech));
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const tl=row*(columns+1)+col,tr=tl+1,bl=tl+columns+1,br=bl+1;
      triangle(pen,[sourcePoints[tl],sourcePoints[tr],sourcePoints[bl]],[moved[tl],moved[tr],moved[bl]]);
      triangle(pen,[sourcePoints[br],sourcePoints[bl],sourcePoints[tr]],[moved[br],moved[bl],moved[tr]]);
    }
    pen.restore();
    drawDisc(pen,disc('crown',images.heart,[362,3,300,204]),512,105,150,102,seconds*tau/29);
    const blink=blinkAmount(seconds);
    for(const eye of [{x:430,y:342},{x:608,y:342}]){
      const p=heartPoint(eye,seconds,speech);
      if(blink>0){
        pen.save();pen.translate(p.x,p.y);pen.rotate(Math.sin(seconds*tau/6.1)*.045);
        pen.beginPath();pen.moveTo(-18,-8);pen.quadraticCurveTo(0,-14,18,-8);pen.lineTo(17,-8+blink*21);pen.quadraticCurveTo(0,-1+blink*17,-17,-8+blink*21);pen.closePath();
        pen.fillStyle='#be8b48';pen.fill();pen.strokeStyle='#82542b';pen.lineWidth=1.5;pen.stroke();pen.restore();
      }
    }
    return true;
  }
  return {drawSky,drawHeart,heartPoint,skyAngle,blinkAmount};
})();
