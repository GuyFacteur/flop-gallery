'use strict';
const byId=id=>document.getElementById(id);
const canvas=byId('world'),museum=byId('museum'),btn=byId('enter'),help=byId('guide'),stick=byId('stick');
const radius=.32,blocks=[...[-1,1].map(s=>[7.81,8.49,-3.4+s*1.16-.34,-3.4+s*1.16+.34]),...cases.map(({x,z})=>[x-.335,x+.335,z-.335,z+.335]),[-6.55,1.3,-2.62,-1.92],[4.2,8.5,1.49,2.31],[-8.485,-7.815,5.215,5.885],
 [-10,-5,-14.32,-14],[-1.6,10,-14.32,-14],[-3.635,-2.965,-33.235-mewExtra,-32.565-mewExtra]];
const pos={x:0,y:1.62,z:8.5},velocity={x:0,z:0},joystick={x:0,z:0},keys=new Set();
let hall,yaw=0,pitch=0,running=false,visited=false,drag=null,thumb=null,last=0,dirty=true,timer;
let mode='paused',attempt=0,zoom=1,zoomTarget=1,stopIndex=0;
const views=['#hall','#amphinobi','#charkos','#pikachu','#verso','#mew','#rumble','#mew-verso','#mew-centre','#fusion','#zenith','#jp151','#svp053','#upc205','#fr205','#holo','#shiny','#movie','#brillant','#bubble','#alt251','#finale','#enfance'];
const linkedView=()=>Math.max(0,views.indexOf(location.hash.toLowerCase()));
const stops=byId('stops'),tourToggle=byId('tourToggle');
const inspect=byId('inspect'),scans=byId('scans');
let centered=null;
function inspectCard(item){
 if(!item||help.open||scans.open)return;
 const previous=mode;
 toggleMenu(false);pause();
 scanViewer.show(item,()=>{
  if(previous==='touch')enter(true);
  if(previous==='locked')enter();
  if(previous==='drag'){enter(true);mode='drag'}
 });
}
inspect.onclick=()=>inspectCard(centered);
function pickAt(e){
 if(mode==='locked')return centered;
 const r=canvas.getBoundingClientRect();
 return hall?.pick(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
}
function toggleMenu(show){
 stops.hidden=!show;tourToggle.setAttribute('aria-expanded',String(show));
}
tourToggle.onclick=()=>toggleMenu(stops.hidden);
stops.onclick=e=>{
 const item=e.target.closest('button');
 if(item){selectView(Number(item.dataset.stop));tourToggle.focus({preventScroll:true})}
};
document.addEventListener('pointerdown',e=>{if(!byId('tour').contains(e.target))toggleMenu(false)});
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function zoomTo(value){
 zoomTarget=value;museum.classList.toggle('zoom',value>1);
}
function selectView(index){
 reset(index);
 if(location.hash!==views[index])try{history.replaceState(null,'',views[index])}catch{}
}
window.addEventListener('hashchange',()=>reset(linkedView()));
function reset(index=0){
 stopIndex=index;toggleMenu(false);zoomTo(1);zoom=1;
 velocity.x=velocity.z=0;
 const aspect=innerWidth/innerHeight,portrait=aspect<1;
 const span=aspect*Math.tan((portrait?Math.max(79,Math.min(101,2*Math.atan(.41/aspect)*180/Math.PI)):64)*Math.PI/360);
 if(index===22){
  pos.x=portrait?4.94:5.72;pos.z=-3.4;yaw=-Math.PI/2;pitch=-.088;
 }else if(index===1){
  pos.x=3.45;pos.z=-14+clamp(3.55/span,3.8,9.3);
  yaw=0;pitch=.023;
 }else if(index===2){
  pos.x=-10+clamp(6.02/span,4.7,13.85);pos.z=-7.91;
  yaw=Math.PI/2;pitch=.016;
 }else if(index===3){
  const d=portrait?1.64:1.75;
  pos.x=-8.15+d;pos.z=5.55+(portrait?.18:.37);
  yaw=Math.PI/2-Math.atan2(pos.z-5.55,d+.46);pitch=.055;
 }else if(index===4){
  pos.x=-9.08;pos.z=5.55;yaw=-Math.PI/2;pitch=0;
 }else if(index===5){
  pos.x=-3.3;pos.z=portrait?-12.3:-12.85;yaw=0;pitch=.03;
 }else if(index>=9&&index<9+cases.length){
  const {x,z,sign}=cases[index-9];
  pos.x=x-sign*(portrait?1.67:2.05);pos.z=z;
  yaw=-sign*Math.PI/2;pitch=index>=19?.018:.073;
 }else if(index===21){
  pos.x=-3.3;pos.z=lastBayZ+(portrait?7.4:5.25);yaw=0;pitch=.088;
 }else if(index===8){
  pos.x=-3.3;pos.z=-14.62-mewBays*bayLength/2;yaw=0;pitch=.03;
 }else if(index===6){
  pos.x=-3.3;pos.z=(portrait?-30.66:-29.88)-mewExtra;yaw=0;pitch=.06;
 }else if(index===7){
  pos.x=-3.3;pos.z=-33.92-mewExtra;yaw=Math.PI;pitch=0;
 }else{
  pos.x=portrait?1.15:3.35;pos.z=portrait?10.3:8.5;
  yaw=portrait?.115:.133;pitch=.034;
 }
 if(!running&&hall)btn.querySelector('span').textContent=index?'Explorer la salle':'Entrer dans la galerie';
 dirty=true;
}
function stopMotion(){
 keys.clear();joystick.x=joystick.z=velocity.x=velocity.z=0;
 thumb=drag=null;stick.firstElementChild.style.transform='';
}
function message(text,delay=3300){
 clearTimeout(timer);byId('notice').textContent=text;
 timer=setTimeout(()=>byId('notice').textContent='',delay);
}
function pause(){
 if(!running)return;
 running=false;mode='paused';attempt++;stopMotion();zoomTo(1);museum.classList.remove('active','free','locked');
 if(document.pointerLockElement===canvas)document.exitPointerLock();
 btn.querySelector('span').textContent='Reprendre la visite';message('');
}
function useDrag(){
 if(!running||mode!=='pending'||document.pointerLockElement===canvas)return;
 mode='drag';museum.classList.add('free');
 message('Clique et glisse pour regarder · 1 à 8 pour rejoindre une œuvre · Échap pour la pause',4300);
}
function lockChanged(){
 if(document.pointerLockElement===canvas){
  if(!running||mode==='touch'){document.exitPointerLock();return}
  mode='locked';drag=null;
  museum.classList.remove('free');museum.classList.add('locked');
  message('Visée FPS · Échap pour libérer la souris',2300);
 }else if(mode==='locked')pause();
}
function lockMouse(){
 const ticket=++attempt;
 mode='pending';drag=null;museum.classList.remove('free');
 if(typeof canvas.requestPointerLock!=='function')return useDrag();
 // Keep the call synchronous with the click, including when resuming after Escape.
 try{
  const request=canvas.requestPointerLock();
  request?.catch(()=>{if(ticket===attempt)useDrag()});
  setTimeout(()=>{
   if(ticket===attempt&&mode==='pending'&&document.pointerLockElement!==canvas)
    message('Autorise la capture de la souris pour activer la visée FPS.',5000);
  },1500);
 }catch{useDrag()}
}
function enter(touch=false){
 if(!hall||running||help.open||scans.open)return;
 toggleMenu(false);visited=true;running=true;museum.classList.add('active');canvas.focus({preventScroll:true});
 if(touch){mode='touch';museum.classList.add('free');return}
 lockMouse();
}
function aim(dx,dy,scale=.0024){
 if(!running)return;
 scale/=zoom;
 yaw=(yaw-dx*scale)%(2*Math.PI);
 pitch=clamp(pitch-dy*scale,-1.49,1.49);dirty=true;
}
document.addEventListener('pointerlockchange',lockChanged);
document.addEventListener('pointerlockerror',useDrag);
document.addEventListener('mousemove',e=>{
 if(mode==='locked'&&document.pointerLockElement===canvas)aim(e.movementX,e.movementY);
});
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 const item=pickAt(e);
 if(item&&(!running||mode==='locked')){e.preventDefault();inspectCard(item);return}
 if(!running){enter(e.pointerType==='touch');return}
 if((mode!=='drag'&&mode!=='touch')||drag)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,item};canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(drag&&drag.id===e.pointerId){
  if(drag.item&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
  drag.item=null;
  aim(e.clientX-drag.x,e.clientY-drag.y,e.pointerType==='touch'?.004:.006);
  drag.x=e.clientX;drag.y=e.clientY;
 }else if(hall&&mode!=='locked'&&e.pointerType==='mouse')canvas.classList.toggle('overCard',!!pickAt(e));
});
function joy(e){
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2;
 const d=Math.max(36,Math.hypot(x,z));joystick.x=x/d;joystick.z=z/d;
 stick.firstElementChild.style.transform='translate('+joystick.x*36+'px,'+joystick.z*36+'px)';
}
stick.onpointerdown=e=>{thumb=e.pointerId;stick.setPointerCapture(thumb);joy(e)};
stick.onpointermove=e=>{if(e.pointerId===thumb)joy(e)};
function release(e){
 if(e.pointerId===thumb){thumb=null;joystick.x=joystick.z=0;stick.firstElementChild.style.transform=''}
 if(e.pointerId===drag?.id){
  const {item}=drag;drag=null;
  if(item&&e.type==='pointerup')inspectCard(item);
 }
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);window.addEventListener('lostpointercapture',release);
const directions={z:'up',w:'up',q:'left',a:'left',s:'down',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',shift:'fast'};
window.addEventListener('keydown',e=>{
 if(help.open||scans.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key.toLowerCase()==='f'&&!e.repeat&&centered){e.preventDefault();inspectCard(centered);return}
 if(e.key==='Escape'){toggleMenu(false);pause();return}
 if(hall&&/^(Digit|Numpad)[0-8]$/.test(e.code)){selectView(Number(e.code.slice(-1)));e.preventDefault();return}
 if(running&&e.key.toLowerCase()==='e'){zoomTo(2.65);return}
 if(mode==='drag'&&e.key.toLowerCase()==='r'&&!e.repeat){lockMouse();return}
 const dir=directions[e.key.toLowerCase()];if(!dir)return;
 if(!running&&dir!=='fast'&&!e.repeat)enter();
 if(running){keys.add(dir);e.preventDefault()}
});
window.addEventListener('keyup',e=>{keys.delete(directions[e.key.toLowerCase()]);if(e.key.toLowerCase()==='e')zoomTo(1)});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function move(dx,dz){
 pos.x+=dx;pos.z+=dz;
 for(const [x,X,z,Z] of blocks){
  const ax=pos.x-clamp(pos.x,x,X),az=pos.z-clamp(pos.z,z,Z),d=Math.hypot(ax,az);
  if(d<radius&&d>0){const t=radius/d-1;pos.x+=ax*t;pos.z+=az*t}
 }
 const x=pos.x-8.7,z=pos.z+3.4,d=Math.hypot(x,z);
 // The passage through the drum is open between its two jambs.
 if(x< -2.72 && Math.abs(z)<.91){
  if(x> -3.88)pos.z=-3.4+clamp(z,-.83+radius,.83-radius);
 }else{
  const inside=d<3.51,limit=inside?3.39-radius:3.55+radius;
  if((inside?d>limit:d<limit)&&d>0){pos.x=8.7+x*limit/d;pos.z=-3.4+z*limit/d}
  if(inside)pos.x=Math.min(pos.x,9.34-radius);
 }
 pos.x=clamp(pos.x,-10+radius,10-radius);pos.z=clamp(pos.z,-36+radius-mewExtra,12-radius);
 if(pos.z<-14.16){
  pos.x=clamp(pos.x,-6.94+radius,.34-radius);
  if(pos.z< -32.15-mewExtra){
   const X=pos.x+3.3,Z=pos.z+32.15+mewExtra,len=Math.hypot(X,Z),limit=3.40-radius;
   if(len>limit){pos.x=-3.3+X*limit/len;pos.z=-32.15-mewExtra+Z*limit/len}
  }
 }
}
function animate(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(running){
  let x=Number(keys.has('right'))-Number(keys.has('left'))+joystick.x;
  let z=Number(keys.has('down'))-Number(keys.has('up'))+joystick.z;
  const speed=(keys.has('fast')?5:2.63)/Math.max(1,Math.hypot(x,z)),k=1-Math.exp(-15*dt);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  velocity.x+=((c*x+s*z)*speed-velocity.x)*k;
  velocity.z+=((-s*x+c*z)*speed-velocity.z)*k;
  if(Math.abs(velocity.x)+Math.abs(velocity.z)>.002){
   const parts=Math.ceil(dt/.012);
   for(let j=0;j<parts;j++)move(velocity.x*dt/parts,velocity.z*dt/parts);
   dirty=true;
  }
 }
 if(zoom!==zoomTarget){
  zoom+=(zoomTarget-zoom)*(1-Math.exp(-17*dt));
  if(Math.abs(zoomTarget-zoom)<.001)zoom=zoomTarget;
  dirty=true;
 }
 if(dirty){
  hall.draw(pos,yaw,pitch,zoom);dirty=false;
  const item=hall.pick?.();
  if(item?.front!==centered?.front){
   inspect.hidden=!item;
   if(item)inspect.querySelector('span').textContent=item.paired?'Voir les scans':'Voir le détail';
  }
  centered=item;
 }
 requestAnimationFrame(animate);
}
byId('help').onclick=()=>help.showModal();
byId('close').onclick=()=>help.close();
byId('home').onclick=()=>{help.close();selectView(0)};
byId('pause').onclick=pause;
btn.onclick=e=>enter(e.pointerType==='touch'||(!e.pointerType&&matchMedia('(pointer:coarse)').matches));
const expand=byId('expand');
if(!document.fullscreenEnabled)expand.hidden=true;
expand.onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await museum.requestFullscreen()}
 catch{message('Plein écran indisponible dans ce navigateur.')}
};
document.addEventListener('fullscreenchange',()=>{
 const full=!!document.fullscreenElement;expand.title=full?'Quitter le plein écran':'Plein écran';expand.setAttribute('aria-label',expand.title);
 expand.querySelector('path').setAttribute('d',full?'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5':'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5');
});
window.addEventListener('resize',()=>{if(!visited)reset(stopIndex);hall?.resize();dirty=true});
reset(linkedView());
buildHall(canvas).then(h=>{
 hall=h;btn.disabled=false;btn.querySelector('span').textContent=stopIndex?'Explorer la salle':'Entrer dans la galerie';requestAnimationFrame(animate);
}).catch(error=>{
 console.error(error);btn.querySelector('span').textContent='Recharger la galerie';btn.disabled=false;btn.onclick=()=>location.reload();
 message('Impossible de charger la salle. Vérifie que WebGL est activé dans ton navigateur.',60000);
});
