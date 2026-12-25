'use strict';
async function childhood(T,scene,walls){
 const [atlas,spines]=await Promise.all([new T.TextureLoader().loadAsync('art/enfance.png'),new T.TextureLoader().loadAsync("art/extensions.jpg")]);
 atlas.anisotropy=4;spines.anisotropy=8;
 const root=new T.Group();scene.add(root);root.position.set(8.7,0,-3.4);root.rotation.y=-Math.PI/2;
 await shelfKeepsakes(T,root).catch(error=>console.warn("Souvenirs indisponibles",error));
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
 // Read each column from top to bottom. Gaps separate adjacent blocks.
 const rows=[
  [[4],[4],[2],[8],[7]],
  [[7,3],[4,1],[11],[8],[7]],
  [[8],[8],[6],[6],[5]],
  [[8],[8],[4],[4],[]]
 ];
 let next=0;
 const columns=rows.map(levels=>levels.map(blocks=>blocks.map(count=>{
  const first=next;next+=count;return {first,count};
 })));
 function shelve(center,column){
  columns[column].forEach((blocks,level)=>{
   let start=center-.422;
   for(const {first,count} of blocks){
    for(let j=0;j<count;j++){
     const i=first+j,x=start+j*.078,z=-.784+.021*sin(i*7.9)+.016*cos(i*.49)+(i%17===2?.046:0);
     const begin=pos.length;
     const y=.695+(4-level)*.448+.175;
     box(x,y,z-.006,.074,.35,.012,12+i);
     for(const side of [-1,1])box(x+side*.034,y,z-.174,.006,.35,.330,11);
     box(x,y,z-.175,.061,.331,.31,11,.72);
     // Keep the catalogue order, rotating only the ends of selected rows.
     const stack=([1,24,33].includes(column*10+level))?3:0;
     const flat=j>=count-stack;
     const lean=({0:.47,3:.14,4:.34,13:.19,21:.21,23:.26,30:.24,32:.52})[column*10+level];
     if(flat || (lean && j===count-1)){
      const a=flat?-pi/2:lean,c=cos(a),s=sin(a);
      const cx=flat?center+.06+.032*sin(i*5):x-.037+.037*c+.175*s;
      const cy=flat?y-.137+.074*(count-1-j):y-.174+.037*s+.175*c;
      for(let k=begin;k<pos.length;k+=3){
       const dx=pos[k]-x,dy=pos[k+1]-y,nx=norm[k],ny=norm[k+1];
       pos[k]=cx+c*dx-s*dy;pos[k+1]=cy+s*dx+c*dy;
       norm[k]=nx*c-ny*s;norm[k+1]=nx*s+ny*c;
      }
     }
    }
    start+=count*.078+.035;
   }
  });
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
     vec2 cell=vec2(mod(id,32.),3.-floor(id/32.));
     vec3 cover=vec3(.105,.092,.102);
     if(k>11.5&&n.z>.9)cover=texture2D(spines,(cell+.01+.98*st)/vec2(32.,4.)).rgb;
     float grain=dust(floor(vec2(p.x-p.z,p.y)*960.));
     cover+=.035*(grain-.5)+.095*max(n.y,0.)*grain;
     float shade=.68+.32*smoothstep(-1.1,-.77,p.z);
     shade*=.64+.36*smoothstep(0.,.04,mod(p.y-.694,.448));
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



// Baked glTF meshes in room coordinates. One draw call for all five keepsakes.
async function shelfKeepsakes(T,root){
 const loader=new T.TextureLoader(),uniforms={};
 const [data]=await Promise.all([
  fetch('art/souvenirs.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),
  ...['carton','baladeur'].flatMap(id=>['diff','arm','nor_gl'].map(async map=>{
   const t=await loader.loadAsync('art/'+id+'-'+map+'.jpg');
   t.flipY=false;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;
   uniforms[id+map]={value:t};
  }))
 ]);
 const size=new Uint32Array(data,0,1)[0],geo=new T.BufferGeometry();
 const buffer=new T.InterleavedBuffer(new Float32Array(data,4,size),12);
 for(const [name,n,start] of [['position',3,0],['normal',3,3],['uv',2,6],['pigment',3,8],['surface',1,11]])
  geo.setAttribute(name,new T.InterleavedBufferAttribute(buffer,n,start));
 geo.setIndex(new T.BufferAttribute(new Uint32Array(data,4+4*size),1));
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,extensions:{derivatives:true},
 vertexShader:`attribute vec3 pigment;attribute float surface;
 varying vec3 p,n,tint,eye;varying vec2 st;varying float id;
 void main(){
  p=position;n=normal;tint=pigment;st=uv;id=surface;
  eye=(cameraPosition-(modelMatrix*vec4(p,1.)).xyz)*mat3(modelMatrix);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`uniform sampler2D cartondiff,cartonarm,cartonnor_gl,baladeurdiff,baladeurarm,baladeurnor_gl;
 varying vec3 p,n,tint,eye;varying vec2 st;varying float id;
 void main(){
  vec3 N=normalize(n),V=normalize(eye),albedo=tint,arm=vec3(1.,.34,0.);
  if(!gl_FrontFacing)N=-N;
  if(id>.5){
   bool box=id<1.5;
   albedo=box?texture2D(cartondiff,st).rgb:texture2D(baladeurdiff,st).rgb;
   arm=box?texture2D(cartonarm,st).rgb:texture2D(baladeurarm,st).rgb;
   vec3 bump=2.*(box?texture2D(cartonnor_gl,st).rgb:texture2D(baladeurnor_gl,st).rgb)-1.;
   vec3 a=cross(dFdy(p),N),b=cross(N,dFdx(p));
   vec2 u=dFdx(st),v=dFdy(st);
   vec3 X=a*u.x+b*v.x,Y=a*u.y+b*v.y;
   N=normalize(N*bump.z+(X*bump.x+Y*bump.y)/max(max(length(X),length(Y)),.000000001));
  }
  vec3 L=normalize(vec3(-sign(p.x)*.64,.85,.7));
  float highlight=pow(max(0.,dot(N,normalize(V+L))),mix(110.,9.,arm.g));
  float rim=pow(1.-max(0.,dot(N,V)),4.);
  float ao=(.5+.5*arm.r)*(.64+.36*smoothstep(0.,.03,mod(p.y-.694,.448)));
  vec3 color=albedo*(.46+.47*max(dot(N,L),0.)+.09*N.y)+(.58*highlight+.17*rim)*(1.-.84*arm.g);
  gl_FragColor=vec4(color*ao*vec3(1.,.93,.84),1.);
 }`});
 root.add(new T.Mesh(geo,mat));
 const shadow=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;void main(){gl_FragColor=vec4(.04,.023,.012,.76*(1.-smoothstep(.2,1.,length(st*2.-1.))));}`});
 for(const [x,row,z,w,d] of [[-2.4,2,-.81,.123,.101],[-2.767,2,-.93,.24,.135],[1.61,2,-.91,.197,.193],[2.585,4,-.944,.64,.412],[-1.355,1,-.89,.205,.135]]){
  const spot=new T.Mesh(new T.PlaneGeometry(w,d),shadow);
  spot.rotation.x=-Math.PI/2;spot.position.set(x,.6958+(4-row)*.448,z);root.add(spot);
 }
}
