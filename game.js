const $=s=>document.querySelector(s);
const canvas=$('#magic'),ctx=canvas.getContext('2d'),card=$('#card'),form=$('#form');
const names=['Врата самопознания','Небо рождения','Вы сейчас работаете?','Зал зеркал','Мост ветров','Сад Луны','Кузница дракона','Обсерватория','Сердце храма'];
const audioScenes=['gates','birth','fire','mirrors','bridge','garden','forge','observatory','heart'];
const welcome=$('#welcome'),journey=$('#journey'),channels=$('#channels');
const answers=[...document.querySelectorAll('.answer')];
let page=0,burst=0,transitioning=false;
for(let n=0;n<9;n++){new Image().src='scene'+n+'.webp'}
const scene=n=>n===1?'observatory.webp':'scene'+n+'.webp';
const sapphire=new Image();sapphire.src='sapphire.png';
function refreshProfile(){
 answers.forEach((button,index)=>button.setAttribute('aria-pressed',String(journeyState.data.work===(index===0?'yes':'no'))));
 document.querySelectorAll('[data-intention]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.intention===journeyState.data.intention)));
 $('#fire-next').disabled=!journeyState.data.work||!journeyState.data.intention;
 $('#fire-intention').hidden=page!==2||!journeyState.data.work;
}
function show(n,focus=true){
 burst=0;page=n;
 const native=n<3;
 card.hidden=!native;$('#chapter-card').hidden=native;
 if(native){dragonMotion?.setScene(n);$('#art').src=scene(n)}
 document.body.style.setProperty('--wall','url(scene'+n+'.webp)');
 $('#flames').hidden=n!==2;
 $('#name').textContent=names[n];$('#step').textContent=(n+1)+' / 9';
 $('#back').textContent=n===0?'‹ На главный экран':'‹ Назад';$('#back').hidden=false;
 $('#first').hidden=n!==0;form.hidden=n!==1;$('#third').hidden=n!==2;
 refreshProfile();
 if(!native)chapterJourney.enter(n,travel,goHome);
 else {mirrorChamber.sync();bridgeWind.sync();moonGarden.sync();finalAtmosphere.sync()}
 if(!journey.hidden){
  journeyState.data.started=true;journeyState.data.page=n;journeyState.save();
  gameSound.setScene(n===8&&journeyState.data.ending?'ending':audioScenes[n]);
 }
 if(native){card.classList.remove('enter');void card.offsetWidth;card.classList.add('enter');paint(performance.now())}
 if(focus)$(native?'#name':'#chapter-title').focus({preventScroll:true});
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function travel(target){
 if(transitioning||target===page||target<0||target>8)return;
 transitioning=true;
 gameSound.stopNarration();
 const arrival=$('#arrival');
 card.inert=true;$('#chapter-card').inert=true;$('#back').disabled=true;
 try{
  if(page<3&&target<3){
   arrival.src=scene(target);
   await arrival.decode().catch(()=>{});
   if(reduced.matches&&page===1&&target===2){burst=performance.now();paint(burst+550);await pause(520)}
   if(!reduced.matches&&target>page){
    if(page===0){await $('.hall').decode().catch(()=>{});card.classList.add('opening');await pause(3320)}
    else{burst=performance.now();await pause(1750)}
   }
   arrival.hidden=false;
   const dissolve=arrival.animate([{opacity:0},{opacity:1}],{duration:reduced.matches?180:720,easing:'ease-in-out',fill:'both'});
   await dissolve.finished;
   show(target,false);
   card.classList.remove('opening');arrival.hidden=true;dissolve.cancel();
  }else show(target,false);
 }finally{
  transitioning=false;card.inert=false;$('#chapter-card').inert=false;$('#back').disabled=false;
  $(page<3?'#name':'#chapter-title').focus({preventScroll:true});
  journey.scrollIntoView({block:'start',behavior:'instant'});
 }
}
function next(){travel(page+1)}
document.querySelectorAll('#first button').forEach(button=>button.onclick=next);
function refreshResume(){
 $('#resume').hidden=!journeyState.data.started;
 $('#begin').textContent=journeyState.data.started?'Вернуться к вратам':'Начать путь';
}
function openJourney(target){
 welcome.hidden=true;journey.append(channels);journey.hidden=false;
 show(target);journey.scrollIntoView({block:'start',behavior:'instant'});gameSound.start();
}
function goHome(){
 if(transitioning)return;
 journey.hidden=true;welcome.append(channels);welcome.hidden=false;mirrorChamber.sync();bridgeWind.sync();moonGarden.sync();finalAtmosphere.sync();
 refreshResume();gameSound.setScene('welcome');
 $(journeyState.data.started?'#resume':'#begin').focus({preventScroll:true});
}
$('#begin').onclick=()=>openJourney(0);
$('#resume').onclick=()=>openJourney(journeyState.data.page);
$('#back').onclick=()=>page>0?travel(page-1):goHome();
const today=new Date();$('#birth').max=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
function restoreBirth(){
 const saved=journeyState.data.birth;
 $('#birth').value=saved.date;$('#time').value=saved.time;$('#place').value=saved.place;
 $('#time').disabled=saved.unknown;
 $('#unknown').setAttribute('aria-pressed',String(saved.unknown));
 $('#unknown').textContent=saved.unknown?'Указать время':'Не знаю время';
}
function saveBirth(){
 journeyState.data.birth={date:$('#birth').value,time:$('#time').value,place:$('#place').value.trim(),unknown:$('#time').disabled};journeyState.save();
}
form.addEventListener('input',saveBirth);
$('#unknown').onclick=()=>{
 const input=$('#time');input.disabled=!input.disabled;
 $('#unknown').setAttribute('aria-pressed',String(input.disabled));
 $('#unknown').textContent=input.disabled?'Указать время':'Не знаю время';saveBirth();
};
form.onsubmit=event=>{
 event.preventDefault();
 if(!$('#place').value.trim()){$('#place').value='';$('#place').reportValidity();return}
 if(!form.reportValidity())return;
 saveBirth();next();
};
answers.forEach((button,index)=>button.onclick=()=>{
 journeyState.data.work=index===0?'yes':'no';journeyState.save();refreshProfile();
 burst=performance.now();gameSound.setScene('answer');
 $('#intention-title').focus({preventScroll:true});
 $('#fire-intention').scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
});
document.querySelectorAll('[data-intention]').forEach(button=>button.onclick=()=>{
 journeyState.data.intention=button.dataset.intention;journeyState.save();refreshProfile();
});
$('#fire-next').onclick=()=>{if(journeyState.data.work&&journeyState.data.intention)travel(3)};
$('#restart').onclick=()=>{
 journeyState.reset();form.reset();restoreBirth();refreshProfile();
 if(page===0)show(0);else travel(0);
};
$('#share').onclick=async()=>{const url=location.origin+location.pathname;try{if(navigator.share)await navigator.share({title:names[0],url});else{await navigator.clipboard.writeText(url);$('#share').textContent='Скопировано';setTimeout(()=>$('#share').textContent='Репост',2500)}}catch(e){if(e.name!=='AbortError')prompt('Ссылка на игру',url)}};
restoreBirth();refreshResume();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sparks=Array.from({length:58},(_,i)=>({a:Math.random(),b:Math.random(),s:.5+Math.random(),p:Math.random()*6.28}));
function glow(x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
// Each strip wraps once around a hoop. Connected strokes and suspended accents
// form three different inscriptions, drawn once at several illumination levels.
const letterforms = [
 'M0 27 Q5 29 8 17 Q13 3 13 14 Q12 22 7 28 Q13 21 19 19 Q25 17 19 26 Q21 29 28 25',
 'M0 25 Q8 29 10 18 Q12 12 15 16 Q17 19 12 24 Q23 11 23 18 Q22 23 19 27 Q22 28 28 25 M15 11 Q18 6 20 9',
 'M0 25 Q6 29 11 20 Q16 12 21 15 C26 19 9 29 12 34 Q15 38 21 27 Q23 25 28 25',
 'M0 25 Q6 29 12 17 Q19 3 20 8 Q20 14 14 19 C25 12 24 23 15 26 Q20 29 28 25 M22 9 L25 6',
 'M0 25 Q7 29 12 19 Q17 12 18 18 Q17 23 14 26 Q19 21 24 17 Q21 25 22 26 Q24 27 28 25 M13 12 L17 8 M18 12 L22 8',
 'M0 25 Q6 29 11 20 C15 11 25 12 22 18 Q20 22 14 21 C10 26 19 30 28 25'
].map(path=>new Path2D(path));
const segments=80, stripWidth=1280, stripHeight=44;
const inscriptions=['031452104253','420351254310','153204341502'];
function engravedStrip(sequence, level){
 const strip=document.createElement('canvas');
 strip.width=stripWidth;strip.height=stripHeight;
 const pen=strip.getContext('2d');
 const light=level/11;
 const brass=pen.createLinearGradient(0,0,0,stripHeight);
 for(const [stop,base] of [[0,18],[.05,75],[.13,42],[.33,32],[.72,24],[.88,39],[.95,65],[1,20]]){
  brass.addColorStop(stop,'hsl(38 72% '+(base+light*12)+'%)');
 }
 pen.fillStyle=brass;pen.fillRect(0,0,stripWidth,stripHeight);
 pen.scale(stripWidth/(36*28),1);
 pen.lineJoin='round';pen.lineCap='round';
 for(let n=0;n<36;n++){
  const shape=letterforms[sequence[n%sequence.length]];
  pen.strokeStyle='#63310d';pen.lineWidth=3.8;pen.stroke(shape);
  pen.shadowBlur=light*7;pen.shadowColor='#ffae35';
  pen.strokeStyle='hsl('+(35+light*14)+' 100% '+(61+light*34)+'%)';
  pen.lineWidth=1.65+light*.65;pen.stroke(shape);
  pen.shadowBlur=0;pen.translate(28,0);
 }
 return strip;
}
const ringTextures=inscriptions.map(sequence=>Array.from({length:12},(_,level)=>engravedStrip(sequence,level)));

function drawOrrery(x,y,t){
 const edges=[];
 for(let ring=0;ring<3;ring++){
  const direction=ring===1?-1:1;
  const spin=direction*t*[1.14,.94,.72][ring]+ring*1.45;
  const tilt=[.79,-.74,.28][ring],radius=[145,137,152][ring];
  const width=[27,25,24][ring];
  // Project the band's axis along with its circumference.
  const acrossX=-width*Math.sin(tilt)*Math.sin(spin);
  const acrossY=width*(Math.cos(tilt)+.17*Math.sin(tilt)*Math.cos(spin));
  let previous;
  for(let i=0;i<=segments;i++){
   const angle=2*Math.PI*i/segments+t*direction;
   const u=radius*Math.cos(angle),v=radius*Math.sin(angle);
   const depth=-u*Math.sin(spin)+v*Math.cos(tilt)*Math.cos(spin);
   const point={x:x+u*Math.cos(spin)+v*Math.cos(tilt)*Math.sin(spin),y:y+v*Math.sin(tilt)-depth*.17,z:depth};
   if(previous)edges.push({a:previous,b:point,z:(depth+previous.z)/2,ring,index:i-1,acrossX,acrossY});
   previous=point;
  }
 }
 ctx.save();ctx.globalCompositeOperation='source-over';
 let gemDrawn=false;
 const slice=stripWidth/segments;
 for(const e of edges.sort((a,b)=>a.z-b.z)){
  if(!gemDrawn && e.z>=0 && sapphire.naturalWidth){ctx.drawImage(sapphire,x-40,y-40,81,81);gemDrawn=true}
  const normalAngle=Math.atan2(e.z,(e.a.x+e.b.x)/2-x);
  const reflection=Math.max(0,Math.cos(normalAngle-1.9-.45*Math.sin(t*.8+e.ring)));
  const level=Math.round(11*(.16+.84*reflection**7));
  ctx.save();
  ctx.transform((e.b.x-e.a.x)/slice,(e.b.y-e.a.y)/slice,e.acrossX/stripHeight,e.acrossY/stripHeight,e.a.x-e.acrossX/2,e.a.y-e.acrossY/2);
  ctx.drawImage(ringTextures[e.ring][level],e.index*slice,0,slice,stripHeight,-.35,0,slice+.7,stripHeight);
  ctx.restore();
 }
 ctx.restore();
}
function drawFire(x,y,t){
 const response=burst?Math.max(0,1-(performance.now()-burst)/1350):0;
 const flicker=.5+.3*Math.sin(t*7.1)+.2*Math.sin(t*11.7);
 glow(x,y+5,75+response*32,'rgba(255,111,19,'+(.09+.08*flicker+response*.32)+')');
 if(response)glow(x,y-12,58,'rgba(255,200,99,'+response*.65+')');

}
function paint(ms){
 const t=reduced.matches?1:ms/1000;ctx.setTransform(canvas.width/557,0,0,canvas.height/940,0,0);ctx.clearRect(0,0,557,940);ctx.globalCompositeOperation='lighter';
 const [x,y]=[[298,598],[282,367],[286,386]][page];const pulse=.5+.5*Math.sin(t*2.8);
 glow(x,y,page===2?80:56,page===1?'rgba(92,139,255,'+(.2+.16*pulse)+')':'rgba(255,147,21,'+(.18+.17*pulse)+')');
 if(page===1){
  drawOrrery(x,y,t);
  if(burst){
   const age=Math.max(0,(ms-burst)/1000);
   const intensity=Math.min(1,age/.42)*(.88+.12*Math.sin(age*5));
   glow(x,y,116,'rgba(24,74,255,'+intensity*.96+')');
   glow(x,y,62,'rgba(45,180,255,'+intensity+')');
   glow(x,y,22,'rgba(224,250,255,'+intensity+')');
  }
 }else if(page===0 && !card.classList.contains('opening')){
  ctx.save();ctx.translate(x,y);ctx.rotate(t*.22);
  const radius=76;
 for(let i=0;i<24;i++){ctx.rotate(Math.PI/12);ctx.strokeStyle=i%3?'#ffde9755':'#ffe6a6c9';ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(0,0,radius,.04,.18);ctx.stroke();ctx.beginPath();ctx.moveTo(radius-2,0);ctx.lineTo(radius+(i%3?2:8),0);ctx.stroke()}ctx.restore();
 }else if(page===2){
  drawFire(x,y,t);
 }
 sparks.forEach((p,i)=>{let k=(p.b+t*(page===2?.17:.075)*p.s)%1;
 let sx=page===2?x+(p.a-.5)*(105+60*k)+Math.sin(t+p.p)*9:p.a*557;
 let sy=page===2?y-k*212:(p.b*940-t*(9+p.s*8))%940;if(sy<0)sy+=940;
 let a=page===2?Math.sin(k*Math.PI):(.5+.5*Math.sin(t*p.s+p.p))**3;
 ctx.globalAlpha=a*.86;ctx.fillStyle=page===1?'#d5e4ff':'#ffe29b';ctx.beginPath();ctx.arc(sx,sy,p.s*1.6,0,Math.PI*2);ctx.fill();
 if(page!==2 && i%8===0){ctx.fillRect(sx-.6,sy-5,.9,10);ctx.fillRect(sx-4,sy-.5,8,.9)}
 });ctx.globalAlpha=1;if(page===2&&burst&&ms-burst<550&&!reduced.matches)glow(x,y,50+(ms-burst)*.35,'rgba(255,222,141,'+(.6*(1-(ms-burst)/550))+')')
}
new ResizeObserver(()=>{if(page>=3)return;canvas.width=Math.round(card.clientWidth*Math.min(devicePixelRatio,2));canvas.height=Math.round(card.clientHeight*Math.min(devicePixelRatio,2));paint(performance.now())}).observe(card);
function frame(t){if(page<3&&!journey.hidden&&!document.hidden&&!reduced.matches){paint(t);dragonMotion?.draw(t,gameSound.isSpeaking)}requestAnimationFrame(frame)}show(0,false);requestAnimationFrame(frame)
