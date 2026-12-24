'use strict';
const scanViewer=(()=>{
 const get=id=>document.getElementById(id);
 const dialog=get('scans'),stage=get('scanStage'),faces=get('faces');
 const panels=[...stage.querySelectorAll('figure')],buttons=[...faces.querySelectorAll('button')];
 const charkos={title:'The Stolen Charkos',info:'Charkos GL · Détail du triptyque',crop:[895,798,254,421]};
 const entries={
  38:{title:'Rayquaza δ',info:'EX Fantômes Holon · FR · 2006 · 16/110',grade:'PSA Authentic'},
  40:{title:'Démolosse obscur',info:'Neo Destiny · FR · 2002 · 7/105',grade:'PSA Authentic'},
  33:{title:'Mew ex',info:'Destinées de Paldea · FR · 2024 · 232/091',grade:'PSA 9'},
  35:{title:'Mew V',info:'Poing de Fusion · FR · 2021 · 251/264',grade:'PSA 9'},
  28:{title:'Mew',info:'Promo 10e film · Japon · 2007 · Holo',grade:'PSA 9'},
  30:{title:'Mew Brillant',info:'Légendes Brillantes · FR · 2017 · 40/73',grade:'PSA 9'},
  23:{title:'Mew ex',info:'Célébrations · FR · 2021 · 88/92',grade:'PSA 9'},
  25:{title:'Mew chromatique',info:'Célébrations · FR · 2021 · 025/025',grade:'PSA 9'},
  1:{title:'Amphinobi ★',info:'Détail de l’œuvre',crop:[964,820,198,281]},
  2:charkos,3:charkos,
  5:{title:'Pikachu',info:'Grey Felt Hat · 2023 · SVP 085',grade:'PSA 9'},
  14:{title:'Mew ex',info:'151 · Japon · 2023 · 151/165',grade:'PSA 10'},
  16:{title:'Mew ex',info:'Promo 151 · FR · 2023 · SVP 053',grade:'PSA 8'},
  18:{title:'Mew ex',info:'Ultra-Premium · EN · 2023 · 205/165',grade:'PSA 9'},
  20:{title:'Mew ex',info:'Hyper Rare · FR · 2023 · 205/165',grade:'PSA 9'},
  9:{title:'Mew V',info:'Poing de Fusion · 2021 · 113/264',grade:'PSA 9'},
  11:{title:'Mew V',info:'Zénith Suprême · 2023 · 060/159',grade:'PSA 9'},
  7:{title:'Mew',info:'Pokémon Rumble · 2009 · 10/16',grade:'PSA 8'}
 };
 const bound=(v,limit)=>Math.max(-limit,Math.min(limit,v));
 const fingers=new Map();
 let item,face,scale=1,x=0,y=0,afterClose,tap;
 function layout(){
  if(!dialog.open)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  const duo=face==='both',gap=duo?Math.min(w*.06,h*.09):0;
  const labels=duo&&h>320?44:0;
  const available=(w-Math.min(w*.09,80)-gap)/(duo?2:1);
  const crop=entries[item.front].crop;
  const ratios=panels.map(panel=>{
   const image=panel.querySelector('img');
   return crop?crop[2]/crop[3]:image.naturalWidth/image.naturalHeight||761/1280;
  });
  const ratio=duo?Math.max(...ratios):ratios[Number(face==='back')];
  const fh=Math.min(h-labels-12,available/ratio)*scale,fw=fh*ratio;
  x=bound(x,Math.max(0,(fw-w)/2));
  y=bound(y,Math.max(0,(fh-h)/2));
  panels.forEach((p,i)=>{
   p.hidden=!duo&&i!==Number(face==='back');
   if(p.hidden)return;
   const width=fh*ratios[i],shift=duo?(i-.5)*(width+gap):0;
   p.style.cssText='width:'+width+'px;height:'+fh+'px;left:'+((w-width)/2+shift+x)+'px;top:'+((h-labels-fh)/2+y)+'px';
   p.lastElementChild.hidden=!labels;
  });
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.face===face)));
  stage.classList.toggle('zoomed',scale>1);
  get('scale').textContent=Math.round(scale*100)+' %';
  get('minus').disabled=scale<=1;
  get('plus').disabled=scale>=6;
  get('scanHint').textContent=matchMedia('(pointer:coarse)').matches||innerWidth<560
   ? 'Pince pour zoomer · Glisse pour déplacer'
   : 'Molette pour zoomer · Glisse pour déplacer · Échap pour fermer';
 }
 function fit(next=face){
  face=next;x=y=0;scale=1;layout();
 }
 function choose(next){
  if(!item.paired)return;
  if(next==='both'||face==='both')fit(next);
  else{face=next;layout()}
 }
 function magnify(value,cx,cy,dx=0,dy=0){
  const r=stage.getBoundingClientRect();
  if(face==='both'){
   const back=cx==null?item.back:cx>r.left+r.width/2;
   const panel=panels[Number(back)].getBoundingClientRect();
   fit(back?'back':'front');
   // Keep the same point of the chosen scan under the pointer.
   if(cx!=null){
    const ratio=panels[Number(back)].getBoundingClientRect().height/panel.height;
    x=(cx-r.left-r.width/2)-(cx-panel.left-panel.width/2)*ratio;
    y=(cy-r.top-r.height/2)-(cy-panel.top-panel.height/2)*ratio;
   }
  }
  const next=Math.max(1,Math.min(6,value)),factor=next/scale;
  const u=cx==null?0:cx-r.left-r.width/2,v=cy==null?0:cy-r.top-r.height/2;
  x=(x-u)*factor+u+dx;y=(y-v)*factor+v+dy;
  scale=next;layout();
 }
 function close(){
  if(!dialog.open)return;
  fingers.clear();tap=null;dialog.close();afterClose();
 }
 function show(target,callback){
  item=target;afterClose=callback;
  const meta=entries[item.front];
  get('scanName').textContent=meta.title;
  get('scanEdition').textContent=meta.info;
  get('grade').textContent=meta.grade||'';
  get('grade').hidden=!meta.grade;
  faces.hidden=!item.paired;
  panels.forEach((p,i)=>{
   if(i&&!item.paired)return;
   const img=p.querySelector('img');
   img.onload=layout;
   img.src=artworkFiles[item.front+i];
   img.alt=meta.title+' · '+(i?'Verso':'Recto');
   img.style.cssText='';
   if(meta.crop){
    // Use the original photograph at its native resolution, clipped to the card.
    const [left,top,w,h]=meta.crop;
    img.style.cssText='width:'+(2048*100/w)+'%;height:'+(2048*100/h)+'%;left:'+(-100*left/w)+'%;top:'+(-100*top/h)+'%';
   }
  });
  dialog.showModal();
  fit(item.paired&&innerWidth>=700&&innerWidth>=innerHeight*.95?'both':item.back?'back':'front');
 }
 get('leaveScan').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();close()};
 buttons.forEach(b=>b.onclick=()=>choose(b.dataset.face));
 get('minus').onclick=()=>magnify(scale/1.5);
 get('plus').onclick=()=>magnify(scale*1.5);
 get('scale').onclick=()=>fit();
 // A pointer-lock transition can briefly return focus to the document.
 window.addEventListener('keydown',e=>{
  if(!dialog.open||e.ctrlKey||e.altKey||e.metaKey)return;
  switch(e.key.toLowerCase()){
   case 'f':case 'escape':if(!e.repeat)close();break;
   case 'arrowleft':choose('front');break;
   case 'arrowright':choose('back');break;
   case '+':case '=':magnify(scale*1.5);break;
   case '-':magnify(scale/1.5);break;
   case '0':fit();break;
   default:return;
  }
  e.preventDefault();e.stopImmediatePropagation();
 },true);
 stage.addEventListener('wheel',e=>{
  e.preventDefault();
  if(e.deltaY>0&&scale===1)return;
  magnify(scale*Math.exp(bound(-e.deltaY*(e.deltaMode ? .04 : .002),.54)),e.clientX,e.clientY);
 },{passive:false});
 stage.onpointerdown=e=>{
  if(e.button!==0||fingers.size===2)return;
  stage.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,e);
  tap=fingers.size===1&&e.target===stage?e:null;
 };
 stage.onpointermove=e=>{
  const prev=fingers.get(e.pointerId);if(!prev)return;
  const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY;
  if(tap&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<5)return;
  tap=null;
  if(fingers.size===2){
   const other=[...fingers.values()].find(p=>p.pointerId!==e.pointerId);
   const length=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
   magnify(scale*length(e)/length(prev),(prev.clientX+other.clientX)/2,(prev.clientY+other.clientY)/2,dx/2,dy/2);
  }else if(scale>1){x+=dx;y+=dy;layout()}
  fingers.set(e.pointerId,e);
 };
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
  if(!fingers.delete(e.pointerId))return;
  if(tap&&e.type==='pointerup'){
   if(scale>1)fit();
   else magnify(2,e.clientX,e.clientY);
  }
  tap=null;
 };
 new ResizeObserver(layout).observe(stage);
 return {show};
})();
