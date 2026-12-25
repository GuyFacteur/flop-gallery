'use strict';
// French physical expansion families (TCGdex), in release order.
const albums=[
 ['base','Base'],['neo','Neo'],['ecard','e-Cards'],['ex','EX'],
 ['dp','Diamant & Perle'],['pl','Platine'],['hgss','HeartGold','SoulSilver'],
 ['col',"L’Appel des",'Légendes'],['bw','Noir & Blanc'],['xy','XY'],
 ['sm','Soleil et Lune'],['swsh','Épée et Bouclier'],['sv','Écarlate et Violet'],['me','Méga-Évolution']
];
async function albumSpines(T){
 const sheet=document.createElement('canvas');
 sheet.width=sheet.height=2048;
 const c=sheet.getContext('2d');
 await Promise.all(albums.map(async ([id,...lines],i)=>{
  const logo=new Image();
  logo.src='art/bloc-'+id+(i?'.png':'.svg');
  await logo.decode();
  // Bound the printed part of logos with transparent margins.
  const tmp=document.createElement('canvas'),w=tmp.width=logo.width,h=tmp.height=logo.height;
  const ctx=tmp.getContext('2d');ctx.drawImage(logo,0,0);
  const px=ctx.getImageData(0,0,w,h).data;
  let l=w,r=0,t=h,b=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(px[(y*w+x)*4+3]>35){
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  }
  const a=r-l+1,d=b-t+1,s=Math.min(456/a,177/d);
  c.save();c.translate(i%8*256,Math.floor(i/8)*1024);
  const leather=c.createLinearGradient(0,0,256,0);
  ['#100e10','#53494a','#29252a','#211d22','#332e32','#100e10'].forEach((col,j)=>leather.addColorStop([0,.058,.17,.79,.94,1][j],col));
  c.fillStyle=leather;c.fillRect(0,0,256,1024);
  c.fillStyle='#efe6d7';c.textAlign='center';
  c.font='italic bold 34px Georgia';c.fillText('Ultra•PRO',128,87,172);
  c.font='25px Georgia';c.fillText('COLLECTORS',128,150,184);
  c.font='bold 17px Georgia';c.fillText('A L B U M',128,174);
  c.strokeStyle='#c9beac';c.lineWidth=3;c.strokeRect(34,121,188,62);
  c.save();c.translate(128,470);c.rotate(Math.PI/2);
  c.drawImage(logo,l,t,a,d,-a*s/2,-d*s/2,a*s,d*s);c.restore();
  c.fillStyle='#ded3bc';c.fillRect(28,741,200,234);
  c.fillStyle='#30282a';c.strokeStyle=c.fillStyle;c.strokeRect(36,749,184,218);
  c.font='bold 65px Georgia';c.fillText(String(i+1).padStart(2,'0'),128,830);
  c.fillRect(55,851,146,3);
  c.font='bold 28px Georgia';lines.forEach((v,j)=>c.fillText(v,128,916-17*(lines.length-1)+j*34,165));
  c.restore();
 }));
 const texture=new T.CanvasTexture(sheet);texture.anisotropy=8;return texture;
}
async function childhood(T,scene,walls){
 const [atlas,spines]=await Promise.all([new T.TextureLoader().loadAsync('art/enfance.png'),albumSpines(T)]);
 atlas.anisotropy=4;
 const root=new T.Group();scene.add(root);root.position.set(8.7,0,-3.4);root.rotation.y=-Math.PI/2;
 const pi=Math.PI,sin=Math.sin,cos=Math.cos;
 // Bake the local geometry into a single draw, keeping the light pools in room space.
 const pos=[],norm=[],uv=[],kind=[],tone=[],idx=[];
 function add(g,x,y,z,k=0,b=1,ry=0,rx=0,rz=0){
  g.rotateZ(rz);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);
  const a=g.attributes,offset=pos.length/3;
  for(let i=0;i<a.position.count;i++){
   pos.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
   norm.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
   uv.push(a.uv.getX(i),a.uv.getY(i));kind.push(k);tone.push(b);
  }
  for(const n of g.index.array)idx.push(offset+n);
  g.dispose();
 }
 const box=(x,y,z,w,h,d,...args)=>add(new T.BoxGeometry(w,h,d),x,y,z,...args);
 const tube=(x,y,z,r,h,k,b=1,top=r)=>add(new T.CylinderGeometry(top,r,h,36),x,y,z,k,b);
 const plane=(x,y,z,w,h,...args)=>add(new T.PlaneGeometry(w,h),x,y,z,...args);
 const ball=(x,y,z,r,k,b=1)=>add(new T.SphereGeometry(r,20,12),x,y,z,k,b);
 // k: walnut, plaster, rug, unused, brass, warm glass, dark stain, felt, worn boards, dusty top, charcoal enamel.
 const angle=Math.asin(.91/3.45),end=Math.acos(-1.25/3.45);
 for(const s of [-1,1]){
  for(let i=0;i<32;i++){
   const a=s*(angle+(end-angle)*(i+.5)/32);
   const part=(r,y,w,h,d,k,b)=>box(r*sin(a),y,r*cos(a),w,h,d,k,b,a);
   part(3.455,1.58,.185,3.16,.025,1,1);
   part(3.425,.42,.185,.84,.05,0,.68);
   part(3.39,.85,.19,.075,.08,0,1.26);
   part(3.385,.08,.19,.16,.095,6,1);
   part(3.39,3.08,.19,.15,.09,0,1);
   if(i%3===0)part(3.39,.44,.038,.76,.045,0,1);
  }
  box(s*.895,1.3,3.42,.15,2.6,.39,0,1.14);
  box(s*.81,1.29,3.59,.022,2.58,.032,5,.95);
  box(s*.95,1.3,3.602,.048,2.6,.07,6);
 }
 box(0,2.87,3.38,1.86,.64,.12,0,.73);
 box(0,2.55,3.45,1.96,.14,.41,0,1.2);
 box(0,2.49,3.59,1.64,.018,.032,5);
 box(0,2.94,3.57,2.18,.52,.085,6);
 box(0,2.94,3.614,2.12,.46,.012,4);
 box(0,2.94,3.624,2.10,.44,.012,6);
 const c=document.createElement('canvas');c.width=1024;c.height=192;
 const pen=c.getContext('2d');pen.fillStyle='#ffe2ad';pen.font='italic 86px Georgia, serif';pen.textAlign='center';pen.fillText('Souvenirs d’enfance',512,123);
 const title=new T.Mesh(new T.PlaneGeometry(2,.38),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true}));
 title.position.set(0,2.94,3.634);root.add(title);
 const outline=new T.Shape();
 for(let i=0;i<=100;i++){
  const a=-end+2*end*i/100;
  outline[i?'lineTo':'moveTo'](3.48*sin(a),-3.48*cos(a));
 }
 outline.closePath();
 for(const h of [.014,3.16])add(new T.ShapeGeometry(outline),0,h,0,h<1?8:6,1,0,-pi/2);
 box(0,.014,3.43,1.75,.026,.29,0);
 plane(0,.024,.95,3.83,3.49,2,1,0,-pi/2);
 box(0,1.58,-1.26,6.52,3.16,.055,1);
 // Back wall, binder bays, dusty ledges and drawers.
 // 4 columns × 5 shelves, 941 mm clear. 12 albums at 78 mm pitch.
 const runs=[[0,4],[4,3],[7,3],[10,4]];
 function shelve(center,column){
  const [first,count]=runs[column],pitch=.078;
  const start=center+(column%2?-.424:.424-(count-1)*pitch);
  for(let j=0;j<count;j++){
   const i=first+j,x=start+j*pitch,z=-.756-.007*Math.sin(i*7.9);
   const y=.695+2*.448+.175;
   box(x,y,z-.006,.074,.35,.012,12+i);
   for(const side of [-1,1])box(x+side*.034,y,z-.174,.006,.35,.330,11);
   box(x,y,z-.175,.061,.331,.31,11,.72);
  }
 }
 function drawer(x,y,z,w,h){
  box(x,y,z,w,h,.055,0,.93);
  box(x,y,z+.031,w-.084,h-.061,.015,0,.68);
  box(x,y,z+.045,.144,.052,.014,4);
  box(x,y,z+.053,.111,.029,.006,6);
  ball(x,y-.054,z+.061,.018,4,1.5);
 }
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const x=s*(1.46+j*1.065);
   shelve(x,s<0?1-j:2+j);
   box(x,1.54,-1.18,1.07,2.92,.05,0,.52);
   box(x,.34,-.97,1.067,.65,.46,6);
   for(const a of [-1,1]){
    box(x+a*.505,1.53,-.966,.059,2.96,.46,0,.88);
    box(x+a*.503,1.55,-.728,.065,2.94,.035,0,1.16);
    drawer(x,.35+a*.145,-.716,.932,.266);
   }
   for(let i=0;i<6;i++){
    const y=.67+.448*i;
    box(x,y,-.951,1.02,.049,.46,0,.94);
    plane(x,y+.025,-.946,.945,.421,9,.95,0,-pi/2);
    box(x,y-.019,-.717,1.01,.012,.02,4,.78);
   }
   box(x,2.99,-.95,1.065,.105,.515,0,1.2);
   box(x,.091,-.963,1.065,.133,.512,0,.7);
  }
  // Wall lamps above the drawers.
  const x=s*.772;
  box(x,1.98,-1.18,.10,.34,.087,4,.75);
  tube(x,2.04,-1.023,.095,.235,5,.98,.061);
  for(const y of [1.915,2.165])tube(x,y,-1.023,y<2?.1:.068,.027,4);
  box(x,1.899,-1.105,.04,.045,.214,4);
 }
 box(0,.48,-.948,1.90,.92,.534,6);
 box(0,.98,-.916,1.94,.082,.64,0,1.34);
 for(const x of [-.6,0,.6])for(const y of [.23,.52,.81])drawer(x,y,-.666,.572,.257);
 // Shallow display for ungraded cards.
 box(0,1.041,-.918,1.49,.045,.46,0,.9);
 box(0,1.069,-.918,1.427,.013,.391,7);
 for(const s of [-1,1]){
  const x=1.16*s,z=.55;
  box(x,.101,z,.70,.159,.70,6);
  box(x,.626,z,.624,.97,.624,0,.97);
  box(x,.636,z+.314,.52,.778,.024,6);
  box(x,.636,z+.332,.49,.745,.021,0,.78);
  box(x,1.124,z,.698,.077,.698,0,1.23);
  box(x,1.17,z,.643,.02,.643,7);
  for(const a of [-1,1]){
   box(x+a*.066,1.252,z,.026,.154,.034,4);
   box(x+a*.066,1.225,z+.027,.026,.024,.078,4);
   box(x+a*.066,1.237,z+.061,.026,.036,.014,4);
  }
  // Square glass hood above the brass easel.
  const glass=new T.BoxGeometry(.669,.694,.669);
  const hood=new T.Mesh(glass,new T.ShaderMaterial({transparent:true,depthWrite:false,
   vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
   fragmentShader:'varying vec3 n,v;void main(){vec3 r=reflect(-normalize(v),normalize(n));float f=1.-abs(dot(normalize(v),normalize(n)));float shine=smoothstep(.86,1.,sin(r.x*9.+r.y*2.));gl_FragColor=vec4(.99,.9,.72,.034+.22*f*f+.068*shine);}'
  }));
  hood.position.set(x,1.525,z);root.add(hood);
  const frame=new T.LineSegments(new T.EdgesGeometry(glass),new T.LineBasicMaterial({color:new T.Color(.99,.86,.66),opacity:.53,transparent:true}));
  frame.position.copy(hood.position);root.add(frame);
  tube(x,2.996,z,.014,.34,6);
  tube(x,2.819,z,.067,.135,4);
  tube(x,2.711,z,.245,.17,10,1,.084);
  tube(x,2.623,z,.248,.02,4,1.5);
  tube(x,2.607,z,.213,.013,5);
  ball(x,2.61,z,.064,5);
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['kind',kind,1],['tone',tone,1]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(idx);
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{atlas:{value:atlas},spines:{value:spines}},
  vertexShader:`attribute float kind,tone; varying float k,b;varying vec3 p,n;varying vec2 st;
   void main(){p=position;n=normal;k=kind;b=tone;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D atlas,spines;varying float k,b;varying vec3 p,n;varying vec2 st;
   vec3 tex(vec2 a,vec2 cell){return texture2D(atlas,cell*.5+.005+.49*a).rgb;}
   float sq(vec3 v){return dot(v,v);}
   float dust(vec2 a){vec3 t=fract(vec3(a.xyx)*.1031);t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);}
   float plaster(vec2 a){
    vec2 i=floor(a),t=fract(a);t=t*t*(3.-2.*t);
    return mix(mix(dust(i),dust(i+vec2(1.,0.)),t.x),
               mix(dust(i+vec2(0.,1.)),dust(i+vec2(1.)),t.x),t.y)-.5;
   }
   void main(){
    vec3 q=vec3(abs(p.x),p.y,p.z),N=abs(n);
    if(k>10.5){
     float id=floor(k+.5)-12.;
     vec2 cell=vec2(mod(id,8.),1.-floor(id/8.));
     vec3 cover=vec3(.105,.092,.102);
     if(k>11.5&&n.z>.9)cover=texture2D(spines,(cell+.01+.98*st)/vec2(8.,2.)).rgb;
     float grain=dust(floor(vec2(p.x-p.z,p.y)*960.));
     cover+=.035*(grain-.5)+.095*max(n.y,0.)*grain;
     float shade=.68+.32*smoothstep(-1.1,-.77,p.z);
     shade*=.64+.36*smoothstep(1.59,1.63,p.y);
     gl_FragColor=vec4(cover*vec3(1.,.945,.88)*shade*b,1.);return;
    }
    float lamp=sq(q-vec3(.772,2.035,-1.02));
    float pool=length(q.xz-vec2(1.16,.55));
    float h=max(.01,2.63-p.y);
    float spot=exp(-3.2*pool*pool/(.16+h*h))*smoothstep(.0,.28,h);
    vec3 light=vec3(.47,.415,.39)+vec3(1.,.72,.44)*(.41/(.29+lamp)+spot*.86+.18*exp(-pool));
    light*=.77+.22*max(0.,n.y)+.11*N.z;
    vec2 board=N.y>.6?p.xz:N.z>.6?p.xy:p.zy;
    if(N.y<.6&&k<.5&&p.y>1.16&&p.z<-.65&&mod(p.y-.645,.448)>.061)board=board.yx;
    vec3 oak=tex(fract(board*vec2(.48,1.3)+.33),vec2(0,1));
    vec3 col=oak;
    if(k>.5&&k<1.5){
     float u=p.z< -1.222?p.x:3.45*atan(p.x,p.z);
     vec2 wall=vec2(u,p.y);
     col=vec3(.82,.795,.755)+.04*plaster(wall*3.)+.026*plaster(wall*31.)+.036*plaster(wall*286.);
     float edge=min(p.y-.85,3.10-p.y);
     if(p.z< -1.222)edge=min(p.y-1.,min(.94-q.x,3.16-p.y));
     light=vec3(.74,.705,.675)*(1.-.24*exp(-9.*max(0.,edge)))+
           vec3(.32,.23,.145)*exp(-2.2*lamp)+vec3(.095,.076,.058)*spot;
    }else if(k>1.5&&k<2.5)col=tex(st,vec2(1));
    else if(k>4.5&&k<5.5){col=vec3(1.,.84,.54);light=vec3(1.35,1.06,1.01);}
    else if(k>5.5&&k<6.5)col=oak*.36+vec3(.04,.023,.02);
    else if(k>6.5&&k<7.5)col=vec3(.158,.141,.129)+.043*dust(floor(board*480.));
    else if(k>7.5&&k<8.5){
     float plank=floor(p.x*6.);
     col=tex(fract(vec2(p.z*.27+plank*.33,p.x*.75)),vec2(0,1))*(.62+.23*dust(vec2(plank)));
     col*=.59+.41*smoothstep(0.,.019,abs(fract(p.x*6.)-.5));
    }else if(k>8.5&&k<9.5){
     float ash=dust(floor(p.xz*410.));
     col=mix(oak,vec3(.85,.76,.62),.13+.28*ash+.15*smoothstep(.83,1.12,-p.z));
    }else if(k>9.5)col=vec3(.132,.126,.124)*(.85+.36*sin(n.x*3.));
    if(k>3.5&&k<4.5)col=vec3(.62,.425,.24)*(.94+.33*n.y+.16*cos(p.x*82.));
    if((k<.5||k>1.5)&&p.z<-.735&&q.x>.952&&p.y>.69&&p.y<2.94){
     float t=fract((p.y-.67)/.448);
     float edge=abs(fract((q.x-.9275)/1.065)-.5);
     light*=mix(.63,1.,smoothstep(.01,.27,p.z+1.153))*(1.-.56*smoothstep(.52,.96,t))*(1.-.47*smoothstep(.33,.51,edge));
     light+=vec3(.52,.29,.105)*exp(-9.*(1.-t))*smoothstep(.03,.24,p.z+1.17);
    }
    if(k<.5&&p.z<-.68&&p.z>-.764&&q.x>.957&&p.y>.64&&p.y<2.96){
     float top=fract((p.y-.646)/.448);
     float grit=dust(floor(p.xy*335.));
     col=mix(col,vec3(.83,.74,.59),smoothstep(.955,.999,top)*(.26+.60*grit));
    }
    if(p.y<.05){
     vec2 d=max(abs(q.xz-vec2(1.16,.55))-.34,0.);
     light*=.36+.64*smoothstep(.0,.44,length(d));
     light*=.46+.54*smoothstep(-.72,-.16,p.z);
    }
    if(p.z>3.48)light+=.31;
    gl_FragColor=vec4(col*light*b,1.);
   }`
 });
 const model=new T.Mesh(g,mat);root.add(model);walls.push(model);
 // Frail strands in a few of the upper shelf corners.
 const thread=[];
 for(const [x,y,dir,r] of [[-2.99,2.88,1,.29],[1.934,2.88,-1,.21],[2.99,1.986,-1,.165],[-1.987,1.537,1,.125]]){
  const pt=(i,t)=>[x+dir*r*t*(1-i/6),y-r*t*i/6,-.772+.006*i];
  for(let i=0;i<7;i++){
   thread.push(...pt(i,0),...pt(i,1));
   if(i===6)break;
   for(const t of [.22,.39,.61,.89]){
    const a=pt(i,t),b=pt(i+1,t),m=[(a[0]+b[0])/2,(a[1]+b[1])/2-.006,a[2]];
    if(i!==3||t<.8)thread.push(...a,...m,...m,...b);
   }
  }
 }
 const web=new T.BufferGeometry();web.setAttribute('position',new T.Float32BufferAttribute(thread,3));
 root.add(new T.LineSegments(web,new T.LineBasicMaterial({color:new T.Color(.89,.84,.71),transparent:true,opacity:.27})));
 // Sparse motes caught in the light under each shade.
 let seed=873;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dots=[];
 for(let i=0;i<380;i++)dots.push((i%2?1:-1)*1.16+rand()-.5,1.16+rand()*1.42,.09+rand()*.95);
 const particles=new T.BufferGeometry();particles.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 root.add(new T.Points(particles,new T.PointsMaterial({color:new T.Color(1,.86,.61),transparent:true,opacity:.48,size:.006,depthWrite:false})));
}
