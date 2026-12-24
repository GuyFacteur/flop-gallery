'use strict';
// Repeat pairs of interior bays, leaving the entrance and arena light maps intact.
const mewBays=16, bayLength=3.55;
const mewPairs=(mewBays-4)/2, mewExtra=mewPairs*2*bayLength;
// Each entry binds a front/back scan pair to its wall and painted panel.
const mewEntrance=[
 [-1,0,9,13,0,'Poing de Fusion','Mew V   /   113   /   2021'],
 [ 1,0,11,13,1,'Zénith Suprême','Mew V   /   060   /   2023'],
 [-1,1,14,22,0,'151 · Japon','Mew ex   /   151   /   2023'],
 [-1,2,16,22,1,'Promo 151','Mew ex   /   053   /   2023'],
 [ 1,1,18,22,2,'Ultra-Premium','Mew ex   /   205 EN   /   2023'],
 [ 1,2,20,22,3,'Hyper Rare','Mew ex   /   205 FR   /   2023'],
 [-1,3,23,27,0,'Célébrations','Mew ex   /   088   /   2021'],
 [ 1,3,25,27,1,'Célébrations','Mew   /   025   /   2021'],
 [-1,4,28,32,0,'Promo 10e film','Mew   /   Japon   /   2007'],
 [ 1,4,30,32,1,'Légendes Brillantes','Mew Brillant   /   040   /   2017']
].map(([sign,bay,front,file,tile,title,caption])=>({
 sign,x:-3.3+sign*2.15,z:-16.395-bay*bayLength,front,file,tile,title,caption
}));
const lastBayZ=-16.395-(mewBays-1)*bayLength;
const finalists=[-1,1].map(sign=>({sign,x:-3.3+sign*2.15,z:lastBayZ,front:sign<0?33:35}));
const cases=[...mewEntrance,...finalists];
function* gallerySurfaces(){
 const start=-18.17,end=start-2*bayLength;
 for(const [kind,v,uv] of surfaces){
  const depths=v.map(p=>p[2]),near=Math.max(...depths),far=Math.min(...depths);
  // Reuse the white plinth and the shading baked into its five faces.
  if(kind==='porcelain'&&near>0){
   for(const {x,z,sign} of cases)
    yield [kind,v.map(([a,b,c])=>[x-sign*(a+8.15),b,z-sign*(c-5.55)]),uv];
  }
  if(far>=start+.1){yield [kind,v,uv];continue}
  const move=d=>[kind,v.map(([x,y,z])=>[x,y,z-d]),uv];
  if(kind==='rib'){
   const center=(near+far)/2;
   if(center>end+.1&&center<start+.1)
    for(let i=0;i<mewPairs;i++)yield move(i*2*bayLength);
   yield move(mewExtra);
  }else if(near<=start){
   yield move(mewExtra);
  }else{
   // Slice the long floor, ceiling and walls along Z, interpolating their baked UVs.
   function slice(a,b,offset){
    const verts=[],coords=[];
    v.forEach(([x,y,z],i)=>{
     const j=v.findIndex(p=>p[0]===x&&p[1]===y&&p[2]!==z);
     const depth=z===near?a:b, t=(depth-z)/(v[j][2]-z);
     verts.push([x,y,depth-offset]);
     coords.push(uv[i].map((u,k)=>u+t*(uv[j][k]-u)));
    });
    return [kind,verts,coords];
   }
   yield slice(near,start,0);
   for(let i=0;i<mewPairs;i++)yield slice(start,end,i*2*bayLength);
   yield slice(start,far,mewExtra);
  }
 }
}
function mewGallery(ctx){
 const {T,scene,mesh,group,flat,ink,textures,aniso}=ctx;
 const PI=Math.PI, cx=-3.30, midnight=flat(0x161928),charcoal=flat(0x2b2c39),
  white=flat(0xfaf8ff),ice=flat(0xdffbff),pink=flat(0xffc7e4),rose=flat(0xdb477e),red=flat(0xce2742);
 const box=(parent,x,y,z,w,h,d,m)=>mesh(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
 const slab=group(cx,0,-32.90-mewExtra);
 displayCase({...ctx,podium:slab,front:7});
 // Use the print coordinates from the supplied Mew card for both cut-outs.
 function motif(parent,outline,width,x,y,z,depth){
  let p=outline.map(([u,v])=>new T.Vector2(u,-v));
  const bounds=new T.Box2().setFromPoints(p),mid=bounds.getCenter(new T.Vector2()),k=width/(bounds.max.x-bounds.min.x);
  const shape=new T.Shape(p.map(v=>v.clone().sub(mid).multiplyScalar(k)));
  const body=new T.ExtrudeGeometry(shape,{depth,bevelSegments:2,bevelSize:.006,bevelThickness:.004});
  body.setDrawRange(body.groups[1].start,body.groups[1].count);
  mesh(parent,body,midnight,x,y,z-depth);
  const face=new T.ShapeGeometry(shape),attr=face.attributes;
  for(let i=0;i<attr.position.count;i++){
   const u=attr.position.getX(i)/k+mid.x,v=attr.position.getY(i)/k+mid.y;
   attr.uv.setXY(i,u/761,1+v/1280);
  }
  mesh(parent,face,new T.MeshBasicMaterial({map:textures[7]}),x,y,z+.0045);
 }
 const mew=[[241,522],[273,520],[293,541],[340,576],[339,569],[366,519],[373,496],[400,508],[418,507],[438,514],[467,509],[468,535],[472,546],[478,592],[473,605],[437,622],[416,624],[440,664],[409,665],[391,685],[407,700],[399,712],[394,711],[370,684],[352,678],[344,696],[329,690],[340,672],[333,664],[339,647],[271,620],[273,616],[353,599],[289,548],[269,552]];
 const logo=[[433,706],[444,697],[461,689],[477,688],[490,694],[497,690],[522,683],[531,688],[549,672],[561,688],[591,687],[594,699],[601,692],[646,700],[627,756],[647,759],[644,784],[664,784],[658,790],[665,793],[660,796],[672,801],[616,813],[615,804],[593,805],[591,809],[543,815],[543,824],[532,817],[527,825],[519,817],[507,831],[508,804],[491,806],[478,820],[466,809],[444,811],[441,793],[449,792],[447,778],[419,775],[429,768],[423,765],[430,762],[420,755],[458,754],[448,729],[444,729]];
 function sign(parent,w,h,x,y,z,lines,angle=0){
  const c=document.createElement('canvas');c.width=1536;c.height=Math.round(1536*h/w);
  const g=c.getContext('2d');g.textBaseline='middle';g.textAlign='center';
  for(const [text,yy,size,weight,color] of lines){
   g.fillStyle=color;g.font=weight+' '+Math.round(size*c.height)+'px Jakarta, sans-serif';
   g.fillText(text,c.width/2,yy*c.height,c.width*.985);
  }
  const map=new T.CanvasTexture(c);map.anisotropy=aniso;
  const a=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);
  a.rotation.y=angle;
 }
 const entry=group(cx,0,-14);
 // Wayfinding and recessed lighting on both sides of the portal.
 const header=[['G A L E R I E',.21,.17,'650','#484048'],['MEW',.66,.62,'800','#211d25']];
 sign(entry,1.58,.78,-2.98,1.62,.009,header);
 motif(entry,mew,.71,-2.98,2.50,.053,.04);
 sign(entry,1.55,.29,0,4.27,.008,[['S A L L E    0 2',.5,.51,'600','#211d25']]);
 for(const s of [-1,1]){
  box(entry,s*1.691,1.90,-.16,.018,3.8,.32,midnight);
  box(entry,s*1.679,1.90,-.145,.01,3.8,.052,pink);
 }
 box(entry,0,3.786,-.16,3.4,.025,.32,midnight);
 box(entry,0,3.766,-.145,3.36,.017,.052,pink);
 sign(entry,1.45,.31,0,4.21,-.328,[['R E T O U R    /    0 1',.5,.48,'650','#332d3c']],PI);
 // The bays intentionally have no works. Their sequence is left to the collector.
 const bay=new T.Group();
 {
  const z=-16.395;
  box(bay,cx,5.418,z,4.86,.064,.24,midnight);
  box(bay,cx,5.38,z,4.54,.02,.112,white);
  for(const s of [-1,1]){
   const fixture=group(cx+s*2.15,5.10,z);
   mesh(bay,new T.CylinderGeometry(.02,.02,.23,12),midnight,cx+s*2.15,5.276,z);
   bay.add(fixture);
   fixture.rotation.z=s*.428;
   mesh(fixture,new T.CylinderGeometry(.087,.087,.26,24),charcoal);
   mesh(fixture,new T.CylinderGeometry(.073,.073,.009,24),white,0,-.132,0);
   box(bay,cx+s*3.788,.082,z,.024,.164,3.40,midnight);
   box(bay,cx+s*3.771,.147,z,.012,.017,3.40,pink);
  }
 }
 // Share each fixture across all bays in one instanced draw.
 bay.updateMatrixWorld(true);
 bay.traverse(obj=>{
  if(!obj.isMesh)return;
  const copies=new T.InstancedMesh(obj.geometry,obj.material,mewBays);
  for(let i=0;i<mewBays;i++){
   const transform=obj.matrixWorld.clone();
   transform.elements[14]-=i*bayLength;
   copies.setMatrixAt(i,transform);
  }
  scene.add(copies);
 });
 for(let i=0;i<mewBays;i+=4){
  const number=String(i+1).padStart(2,'0');
  for(const s of [-1,1]){
   const label=group(cx+s*3.634,0,-14.86-i*bayLength,-s*PI/2);
   sign(label,.32,.20,0,1.58,.001,[[number,.5,.68,'650','#493e50']]);
  }
 }
 // The curved LED panorama evokes the open-air arena printed on Mew 10/16.
 // Gradients, clouds, stands and the individual crowd seats share one texture.
 function arenaScreen(){
  const c=document.createElement('canvas');c.width=4096;c.height=1080;
  const g=c.getContext('2d'),W=c.width,H=c.height;
  let seed=151;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function fill(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
  const sky=g.createLinearGradient(0,0,0,750);
  for(const [v,col] of [[0,'#136bc8'],[.46,'#39bcee'],[.82,'#a4e8fb'],[1,'#edfdff']])sky.addColorStop(v,col);
  fill(sky,0,0,W,H);
  for(let i=0;i<42;i++){
   const x=rnd()*W,y=295+rnd()*345,d=50+rnd()*102;
   for(let j=0;j<10;j++){
    const a=x+d*(rnd()-.5)*3.2,b=y+d*(rnd()-.44)*.46,sz=d*(.49+rnd()*.6);
    const cloud=g.createRadialGradient(a,b,0,a,b,sz);
    cloud.addColorStop(0,'rgba(250,251,255,.56)');cloud.addColorStop(1,'rgba(235,249,255,0)');
    fill(cloud,a-sz,b-sz,sz*2,sz*2);
   }
  }
  fill('#295799',0,703,W,377);
  const colors=['#447acc','#4fabe8','#78e7fa','#4295cb','#f2faff','#32518a','#c9aff6','#2672a6'];
  for(let row=0;row<25;row++){
   const y=712+row*15;
   fill('#1b4981',0,y,W,3);
   for(let x=0;x<W;x+=13){
    const tint=colors[Math.floor(rnd()*colors.length)];
    fill(tint,x+rnd()*3,y+rnd()*5,10,9+rnd()*4);
    if(rnd()<.012){g.fillStyle='#fff';g.beginPath();g.arc(x,y,5,0,2*PI);g.fill()}
   }
  }
  for(let k=0;k<=16;k++){
   const x=k*256;
   fill('#315993',x-11,702,22,378);
   for(let j=0;j<23;j++)fill('#72bcd6',x-10,713+j*16,20,3);
  }
  fill('#102d54',0,855,W,51);fill('#c1f1ff',0,856,W,4);
  for(let k=0;k<256;k++)fill(k%32<16?'#ff5362':'#69dfef',16*k+1,874,14,12);
  for(let k=0;k<16;k++){
   const x=k*256+128;
   fill(k%2?'#f04055':'#f3fcff',x-34,658,70,44);fill('#203756',x-37,657,4,50);
  }
  // A break in the seating behind the case keeps the silhouette readable.
  const shade=g.createLinearGradient(0,690,0,1080);
  shade.addColorStop(0,'rgba(24,18,64,0)');shade.addColorStop(.24,'rgba(20,19,64,.28)');shade.addColorStop(1,'rgba(16,12,39,.63)');
  fill(shade,0,697,W,383);
  for(let j=0;j<3;j++){
   const w=308-j*22,b=720+j*18;
   g.beginPath();g.moveTo(W/2-w,1080);g.lineTo(W/2-w,b+76);
   g.lineTo(W/2-w+76,b);g.lineTo(W/2+w-76,b);g.lineTo(W/2+w,b+76);
   g.lineTo(W/2+w,1080);g.closePath();g.fillStyle=['#191735','#ff94c9','#1a1733'][j];g.fill();
  }
  const glow=g.createRadialGradient(W/2,946,0,W/2,946,235);
  glow.addColorStop(0,'rgba(248,124,217,.68)');glow.addColorStop(1,'rgba(194,76,184,0)');
  fill(glow,0,727,W,353);
  const map=new T.CanvasTexture(c);map.anisotropy=aniso;
  return new T.ShaderMaterial({uniforms:{screen:{value:map}},
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 st;uniform sampler2D screen;
    void main(){vec3 col=texture2D(screen,st).rgb;
     vec2 cell=st*vec2(1280.,336.);
     float fade=1.-smoothstep(.38,1.2,length(fwidth(cell)));
     col*=1.-.14*fade*smoothstep(.35,.52,length(fract(cell)-.5));
     col*=.80+.20*sin(st.x*3.14159);
     gl_FragColor=vec4(col,1.);}`});
 }
 const arena=group(cx,0,-32.15-mewExtra);
 // Keep the entire back of the display accessible from either side.
 function arc(r,lo,hi,material,span=1.56,center=0){
  const geo=new T.CylinderGeometry(r,r,hi-lo,144,1,true,PI-span+center,2*span);
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  material.side=T.DoubleSide;
  return mesh(arena,geo,material,0,(hi+lo)/2,0);
 }
 arc(3.55,0,4.50,midnight);
 arc(3.532,1.22,4.13,arenaScreen());
 arc(3.511,4.125,4.158,ice);
 arc(3.505,1.15,1.24,white);
 arc(3.5,.99,1.14,red);
 arc(3.48,.10,.123,flat(0xf44962));
 for(let k=-6;k<=6;k++){
  const angle=k*.247;
  arc(3.49,.32,.88,charcoal,.118,angle);
  arc(3.47,.54,.636,k%2?rose:red,.103,angle);
 }
 const yellow=new T.MeshPhongMaterial({color:ink(0xe4ac35),specular:ink(0x483419),shininess:24});
 for(const s of [-1,1]){
  for(const a of [.74,1.35]){
   const post=group(cx+s*3.428*Math.sin(a),0,-32.15-mewExtra-3.428*Math.cos(a));
   mesh(post,new T.CylinderGeometry(.092,.123,1.64,8),yellow,0,.82,0);
   mesh(post,new T.CylinderGeometry(.129,.145,.143,8),charcoal,0,.072,0);
   for(const h of [1.32,1.51])mesh(post,new T.CylinderGeometry(.099,.099,.056,8),midnight,0,h,0);
  }
  box(scene,cx+s*3.61,2.25,-30.60-mewExtra,.14,4.50,3.25,midnight);
  box(scene,cx+s*3.53,1.075,-30.60-mewExtra,.025,.135,3.25,red);
  box(scene,cx+s*3.53,1.195,-30.60-mewExtra,.025,.079,3.25,white);
  box(scene,cx+s*3.53,4.14,-30.60-mewExtra,.025,.033,3.25,ice);
  const panel=group(cx+s*3.519,0,-30.75-mewExtra,-s*PI/2);
  sign(panel,2.65,1.21,0,2.61,.008,[['M E W',.41,.63,'800','#fff4fa'],['1 0   /   1 6      +      2 0 0 9',.86,.096,'650','#ec9fc3']]);
 }
 motif(arena,logo,2.18,0,3.085,-3.269,.091);
 const ring=(r,y,w,m)=>{const a=mesh(slab,new T.TorusGeometry(r,w,10,144),m,0,y,0);a.rotation.x=PI/2;return a};
 ring(2.43,4.62,.105,midnight);ring(2.43,4.522,.029,white);
 ring(2.20,4.62,.012,pink);
 for(let i=0;i<12;i++){
  const t=2*PI*i/12;
  mesh(slab,new T.CylinderGeometry(.016,.016,.8,10),midnight,Math.sin(t)*2.43,5.047,Math.cos(t)*2.43);
  const light=group(cx+2.42*Math.sin(t),4.47,-32.9-mewExtra+2.42*Math.cos(t),t);
  light.rotateX(.57);
  box(light,0,0,0,.49,.136,.215,charcoal);
  for(const x of [-.173,-.058,.058,.173])mesh(light,new T.CylinderGeometry(.046,.046,.015,16),ice,x,-.071,0);
 }
}
