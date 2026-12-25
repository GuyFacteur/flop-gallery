'use strict';
async function childhood(T,scene,walls){
 const [atlas,spines]=await Promise.all([new T.TextureLoader().loadAsync('art/enfance.png'),new T.TextureLoader().loadAsync("art/extensions.jpg")]);
 atlas.anisotropy=4;spines.anisotropy=8;
 const root=new T.Group();scene.add(root);root.position.set(8.7,0,-3.4);root.rotation.y=-Math.PI/2;
 shelfKeepsakes(T,root);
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
     const i=first+j,x=start+j*.078,z=-.756-.007*Math.sin(i*7.9);
     const y=.695+(4-level)*.448+.175;
     box(x,y,z-.006,.074,.35,.012,12+i);
     for(const side of [-1,1])box(x+side*.034,y,z-.174,.006,.35,.330,11);
     box(x,y,z-.175,.061,.331,.31,11,.72);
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


// Miniatures are built in millimetres, then batched into one mesh for the room.
function shelfKeepsakes(T,root){
 const positions=[],normals=[],colors=[],indices=[];
 const black=0x251e25, ivory=0xffefd1,red=0xe63830,gold=0xe7a542,blue=0x358ade,green=0x65aa66,pink=0xffabc3;
 const tau=Math.PI*2;
 let origin;
 function place(col,row,x,angle=0,z=-.91){
  origin=new T.Matrix4().makeRotationY(angle);
  origin.scale(new T.Vector3(.001,.001,.001));
  origin.setPosition([-2.525,-1.46,1.46,2.525][col]+x*.001,.6955+(4-row)*.448,z);
 }
 function part(g,c,x,y,z,rz=0,rx=0,ry=0){
  g.rotateZ(rz);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);g.applyMatrix4(origin);
  const a=g.attributes,offset=positions.length/3;
  for(let i=0;i<a.position.count;i++){
   positions.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
   normals.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
   colors.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255);
  }
  if(g.index)for(const n of g.index.array)indices.push(offset+n);
  else for(let j=0;j<a.position.count;j++)indices.push(offset+j);
  g.dispose();
 }
 const box=(c,x,y,z,w,h,d,r=0)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,r);
 const oval=(c,x,y,z,w,h=w,d=w,r=0)=>part(new T.SphereGeometry(1,20,14).scale(w,h,d),c,x,y,z,r);
 const cyl=(c,x,y,z,r,h,top=r,tilt=0)=>part(new T.CylinderGeometry(top,r,h,28),c,x,y,z,tilt);
 const disc=(c,x,y,z,r,h=4)=>part(new T.CylinderGeometry(r,r,h,32),c,x,y,z,0,Math.PI/2);
 const wire=(c,r,points)=>part(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),32,r,8),c,0,0,0);
 function cut(c,x,y,z,pts,d=4,bevel=1){
  const shape=new T.Shape(pts.map(p=>new T.Vector2(...p)));
  part(new T.ExtrudeGeometry(shape,{depth:d,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2}),c,x,y,z);
 }
 function base(r){
  cyl(0x362a30,0,7,0,r,14,r-3);cyl(gold,0,14,0,r-4,2);cyl(black,0,18,0,r-5,6);
 }
 function orb(r,c,style=0){
  base(r*.76);
  const y=r+20;
  for(const s of [-1,1])part(new T.SphereGeometry(r,48,16,0,tau,0,Math.PI/2-.065),s<0?ivory:c,0,y,0,0,s<0?Math.PI:0);
  cyl(black,0,y,0,r*1.004,r*.15);
  disc(black,0,y,r*.944,r*.303,r*.108);disc(ivory,0,y,r*1.01,r*.213);disc(0xc9bdab,0,y,r*1.04,r*.158);disc(0xfff8ea,0,y,r*1.066,r*.134);
  if(style)for(const s of [-1,1]){
   const pts=[];
   for(let j=0;j<10;j++){const a=j*.24+.25;pts.push([s*r*.45,y+r*.891*Math.sin(a),r*.891*Math.cos(a)])}
   wire(style===1?red:gold,r*.105,pts);
  }
 }
 // Enamel pins in a velvet-lined Kanto badge case.
 function badges(){
  box(0x5b3428,0,13,23,473,26,145);box(0x49271c,0,155,0,473,275,32);
  box(gold,0,155,17,456,259,5);box(0x202c42,0,155,21,448,251,5);
  for(const s of [-1,1]){
   box(gold,s*163,28,31,42,13,13);box(gold,s*222,14,96,14,18,3);
  }
  box(gold,0,15,97,46,19,4);box(black,0,14,100,14,7,2);
  const star=(n,r,t=r)=>Array.from({length:2*n},(_,j)=>[Math.sin(j*Math.PI/n)*(j%2?t:r),Math.cos(j*Math.PI/n)*(j%2?t:r)]);
  function pin(x,y,pts,c){
   cut(gold,x,y,27,pts,7,2);cut(c,x,y,36,pts.map(p=>p.map(a=>a*.86)),3);
  }
  pin(-162,214,star(4,43,43),0xadb7c1);cut(0x748293,-162,214,41,star(4,27,27));
  pin(-54,214,[[0,45],[28,4],[28,-15],[18,-31],[0,-38],[-19,-31],[-28,-16],[-28,3]],0x34bdef);
  oval(0xd3faff,-65,203,42,4,10,2,.4);
  pin(54,214,star(8,46,28),0xffbc22);disc(0xfa6a27,54,214,43,18);
  for(let j=0;j<8;j++){
   const a=j*tau/8;
   oval([red,0xfa8742,0xffdc46,green,0x33ccb2,blue,0xa36eca,pink][j],162+25*Math.sin(a),214+25*Math.cos(a),36,11,18,7,-a);
  }
  disc(gold,162,214,43,16);disc(ivory,162,214,46,12);
  pin(-162,96,[[0,-42],[-38,3],[-38,23],[-22,36],[-9,34],[0,22],[10,34],[24,36],[38,23],[38,3]],0xf77ab3);
  disc(gold,-54,96,32,38,12);disc(0xffcf3b,-54,96,40,32);disc(0xffe574,-54,96,44,25);
  pin(54,96,[[0,43],[13,13],[25,28],[33,-8],[20,-32],[0,-40],[-24,-30],[-35,-6],[-25,27],[-14,13]],red);
  cut(0xffad33,54,88,41,[[0,27],[14,-7],[0,-21],[-15,-7]]);
  for(let j=0;j<3;j++)for(const s of [-1,1])oval(j===1?0x78cd57:0x44a764,162+s*14,71+j*20,34,10,20,6,-s*.85);
  oval(green,162,128,34,10,16,6);
 }
 function dex(){
  box(black,0,6,0,313,12,100);
  box(0x991d2b,-81,152,0,171,280,44);box(red,-81,152,21,168,275,12);
  box(red,86,127,7,156,229,22);cyl(0xa41f2f,4,128,22,10,235);
  for(const y of [26,210])cyl(red,4,y,22,12,25);
  disc(ivory,-127,256,31,28);disc(black,-127,256,35,24);oval(0x00b7ef,-127,256,39,21,21,10);oval(0xccffff,-135,265,49,6);
  [red,0xffdd38,green].forEach((v,i)=>{disc(black,-83+i*20,271,29,8);disc(v,-83+i*20,271,32,6)});
  box(ivory,-80,159,31,134,115,8);box(black,-80,164,37,110,88,6);box(0x88c8ae,-80,164,41,99,77,3);
  disc(0x33605b,-80,164,44,27);disc(0x88c8ae,-80,164,47,23);box(0x33605b,-80,164,50,51,4,2);disc(0x33605b,-80,164,52,10);disc(0x88c8ae,-80,164,55,6);
  for(let i=0;i<3;i++)box(black,-40,106+i*4,37,28,2,2);
  disc(black,-137,76,31,15);box(black,-35,58,31,48,15,9);box(black,-35,58,31,15,48,9);
  box(0x5ea966,-100,46,31,53,27,6);
  box(black,87,193,21,126,56,8);box(0x284343,87,193,26,115,45,2);
  for(let j=0;j<5;j++)for(let i=0;i<2;i++)box(0x48a7db,35+26*j,124+21*i,24,24,19,9);
  for(const x of [37,62])box(ivory,x,91,23,22,17,7);
  for(const x of [54,122])box(black,x,46,22,53,23,7);
  disc(gold,135,90,24,12);
 }
 function berries(count){
  cyl(0x6a3826,0,29,0,58,58,92);cyl(0xbb7444,0,58,0,95,10);
  for(let i=0;i<count;i++){
   let x=Math.cos(i*2.4)*52,z=Math.sin(i*2.4)*45,y=76+Math.floor(i/4)*34;
   const c=[0x477cc9,0xf3544a,0xffb7a0][i%3];
   oval(c,x,y,z,31,31+i%3*3,30);
   for(const s of [-1,1])oval(green,x+11*s,y+31,z,9,21,6,-s*.95);
   if(i%3===0)for(let k=0;k<3;k++)oval(0x86bdea,x-11+10*k,y-7+k*5,z+28,4,5,3);
  }
 }
 function crystal(c,r=1){
  base(62*r);
  for(const s of [-1,0,1]){
   const h=(s?91:157)*r;
   part(new T.CylinderGeometry(23*r,28*r,h,6),c,s*32*r,21+h*.5,s*s*14*r,-s*.38);
   part(new T.ConeGeometry(23*r,44*r,6),c,s*57*r,21+h+15*r,s*s*14*r,-s*.38);
  }
 }
 function potion(c){
  cyl(0x394467,0,12,0,42,24);cyl(c,0,66,0,44,91,40);cyl(c,0,123,0,40,24,20);
  cyl(black,0,146,0,22,22);box(ivory,11,170,0,70,26,38);box(c,49,169,0,16,23,30);
  box(black,29,140,0,8,36,19,.4);disc(ivory,0,69,42,25);
  box(red,0,69,46,32,10,3);box(red,0,69,46,10,32,3);
 }
 function cup(){
  base(80);cyl(gold,0,36,0,57,30,18);cyl(gold,0,83,0,14,64);
  for(const s of [-1,1])wire(gold,9,[[s*46,132,0],[s*99,165,0],[s*105,207,0],[s*68,209,0]]);
  cyl(gold,0,173,0,24,130,79);cyl(0xffdb71,0,242,0,83,11);
  disc(black,0,189,63,26);disc(gold,0,189,66,20);disc(black,0,189,70,8);
 }
 // Two shelf figurines based on the owner's card portraits.
 function figure(mew){
  const c=mew?pink:0xffc42c;
  base(104);oval(c,0,107,0,61,79,56);
  if(mew)wire(c,7,[[0,75,-34],[-97,52,-42],[-128,210,-28],[-95,286,-14],[-46,304,0]]);
  else cut(c,0,0,-37,[[41,70],[114,119],[88,139],[142,208],[111,229],[59,133],[85,114]],12);
  if(mew)oval(c,-42,305,0,28,12,13,.18);
  for(const s of [-1,1]){
   oval(c,s*41,46,33,26,25,48);oval(c,s*54,117,34,18,44,21,s*.6);
   if(mew)cut(c,s*51,234,-12,[[-29,0],[s*19,46],[28,0]],25,4);
   else{
    oval(black,s*79,253,0,19,76,18,-s*.45);
    oval(c,s*71,237,0,22,64,20,-s*.45);
   }
  }
  oval(c,0,198,0,86,70,69);
  for(const s of [-1,1]){
   oval(black,s*37,201,62,13,mew?22:14,8,-s*.12);
   if(mew)oval(0x28a6c8,s*37,197,67,11,15,5);
   oval(0xfffff8,s*37-4,207,71,4,5,3);
   if(!mew)oval(red,s*57,175,48,15,13,9);
  }
  if(!mew)oval(black,0,184,69,5,3,3);
  wire(black,1.6,[[-13,172,64],[-6,169,65],[0,171,65],[6,169,65],[13,172,64]]);
 }
 function island(){
  cyl(0x34758a,0,11,0,148,22);cyl(0xdfbc79,0,28,0,139,14,127);
  cyl(0x79a658,0,49,0,126,29,100);
  for(let i=0;i<5;i++)cyl(i%2?ivory:red,0,83+i*38,0,47-i*4,38,43-i*4);
  cyl(black,0,257,0,44,10);cyl(0xffcd6b,0,280,0,27,36);cyl(black,0,313,0,43,30,4);
  for(const x of [-82,79]){
   cyl(0x6a392a,x,84,12,9,42);cyl(0x398569,x,141,12,40,117,0);
  }
 }
 place(0,0,145,-.07);badges();
 place(0,1,122,.16);figure(false);
 place(0,2,14,.12);dex();place(0,2,311,-.23,-.88);orb(93,red);
 place(0,3,306);berries(7);place(0,4,265,-.24);orb(99,blue,1);
 place(1,0,411);crystal(0x64d7ee,.65);
 place(1,1,165,-.2);figure(true);
 place(1,2,433);crystal(0xb583e1,.42);
 place(1,3,302);crystal(0xfa80b6,1.27);
 place(1,4,260,-.1);cup();
 place(2,0,301);berries(6);place(2,1,316,.08);orb(101,black,2);
 place(2,2,236,-.14);cup();
 place(2,3,146,.22);potion(0x53c6cf);place(2,3,295,-.24);potion(0xf69862);
 place(2,4,210);crystal(0x84bafb,1.48);
 place(3,0,307,-.24);orb(103,red);
 place(3,1,307);crystal(0xf6ba53,1.3);
 place(3,2,36,.12);berries(7);place(3,2,271,-.16);orb(104,blue,1);
 place(3,3,132,-.13);island();
 place(3,4,-262,.23);orb(106,red);place(3,4,0);orb(106,blue,1);place(3,4,262,-.2);orb(106,black,2);
 const geo=new T.BufferGeometry();
 for(const [name,arr] of [['position',positions],['normal',normals],['tint',colors]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,3));
 geo.setIndex(indices);
 const mat=new T.ShaderMaterial({
  vertexShader:`attribute vec3 tint; varying vec3 pigment,N,P,V;
  void main(){pigment=tint;N=normal;P=position;V=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pigment,N,P,V;
  void main(){
   vec3 n=normalize(N),v=normalize(V),l=normalize(vec3(-.44,.78,.62));
   float ao=.65+.35*smoothstep(0.,.064,mod(P.y-.694,.448));
   float light=.49+.56*max(dot(n,l),0.)+.16*max(dot(n,vec3(.8,.3,.5)),0.);
   float glint=pow(max(0.,dot(n,normalize(l+v))),34.);
   vec3 col=pigment*light+.38*glint+.08*pow(1.-max(0.,dot(n,v)),3.);
   gl_FragColor=vec4(col*vec3(1.,.945,.87)*ao,1.);
  }`
 });
 root.add(new T.Mesh(geo,mat));
}
