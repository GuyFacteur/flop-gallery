'use strict';
function displayCase({T,mesh,flat,ink,scene,podium,textures,aniso,front=5}){
 const P=podium;
 const mat=(color,specular=0x25231f,shininess=42)=>new T.MeshPhongMaterial({color:ink(color),specular:ink(specular),shininess});
 const black=mat(0x27282b,0x574e42),glow=flat(0xfff8e6);
 const box=(parent,w,h,d,m,x,y,z)=>mesh(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
 if(!scene.getObjectByName('case-light')){
  const soft=new T.HemisphereLight(0xfff6ea,0x998e81,1.52);soft.name='case-light';scene.add(soft);
  const fill=new T.DirectionalLight(0xfff6ed,1.5);
  fill.position.set(6,4,3);scene.add(fill);
 }
 // The floor light pool and contact shadows are baked in Cycles.
 const key=new T.SpotLight(0xffecd4,29,5.1,.292,.78,2);
 key.position.set(0,4.14,.70);key.target.position.set(0,1.52,0);
 P.add(key,key.target);
 const lens=new T.Group();P.add(lens);lens.position.copy(key.position);lens.rotation.x=.261;
 const tube=(r,h,y,m)=>mesh(lens,new T.CylinderGeometry(r,r,h,64),m,0,y,0);
 tube(.121,.34,.17,black);tube(.103,.003,-.002,glow);
 // Gentle falloff of scattered light below the suspended lamp.
 const beam=mesh(lens,new T.CylinderGeometry(.102,.83,2.88,64,1,true),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'varying vec3 n,v; varying float h;void main(){h=uv.y;n=mat3(modelMatrix)*normal;vec4 p=modelMatrix*vec4(position,1.);v=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 n,v;varying float h;void main(){
   float s=clamp(dot(normalize(n),normalize(v)),0.,1.);
   float a=pow(s,2.5)*smoothstep(0.,.75,h)*(.036+.145*pow(h,6.));
   gl_FragColor=vec4(1.,.88,.66,a);
  }`
 }),0,-1.44,0);
 beam.renderOrder=13;
 mesh(P,new T.CylinderGeometry(.013,.013,1.72,16),black,0,5.3,.786);
 // The square block and its lightmap are part of the room geometry.
 // Two clear, slotted acrylic rests hold the slab above the white surface.
 const acrylic=new T.MeshPhongMaterial({
  color:ink(0xe4eeed),specular:ink(0xffffff),shininess:85,
  transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide
 });
 const lip=new T.MeshBasicMaterial({color:ink(0x829394),transparent:true,opacity:.42,depthWrite:false});
 for(const x of [-.084,.084]){
  box(P,.030,.004,.070,lip,x,1.337,0);
  box(P,.026,.067,.042,acrylic,x,1.3735,0);
  for(const z of [-.018,.018]){
   box(P,.026,.012,.007,acrylic,x,1.413,z);
   box(P,.026,.0015,.007,lip,x,1.419,z);
  }
 }
 mountSlab(T,mesh,ink,P,textures,front,1.407);
 // Frameless five-pane cover. The rim tint is confined to the polished glass edges.
 const lampPosition=key.getWorldPosition(new T.Vector3());
 const glass=new T.ShaderMaterial({
  uniforms:{spot:{value:lampPosition}},
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec3 n,p;varying vec2 st;
   void main(){
    n=mat3(modelMatrix)*normal;p=(modelMatrix*vec4(position,1.)).xyz;st=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`uniform vec3 spot;varying vec3 n,p;varying vec2 st;
   void main(){
    vec3 N=normalize(n),V=normalize(cameraPosition-p);
    float cosI=abs(dot(N,V)),fresnel=pow(1.-cosI,4.);
    vec3 R=reflect(-V,N);
    // Reflection of the long skylight mullions and the small suspended spotlight.
    vec2 sky=p.xz+R.xz*(6.26-p.y)/max(.015,R.y);
    vec2 bounds=abs(sky-vec2(.6,.925));
    float lightwell=(1.-smoothstep(5.86,6.12,bounds.x))*(1.-smoothstep(7.25,7.53,bounds.y))*step(.02,R.y);
    vec2 bars=abs(fract((sky-vec2(-5.4,-6.5))/vec2(2.,2.97)+.5)-.5);
    float highlight=lightwell*(.16+.84*smoothstep(.018,.048,min(bars.x,bars.y)));
    if(p.z< -14.)highlight=.8*(1.-smoothstep(.065,.18,abs(R.y-.74)));
    float lamp=pow(max(0.,dot(R,normalize(spot-p))),680.);
    vec2 gap=min(st,1.-st)*.67;
    float d=min(gap.x,gap.y),aa=max(.00018,.64*fwidth(d));
    float rim=1.-smoothstep(.004-aa,.004+aa,d);
    float gleam=1.-smoothstep(.0012-aa,.0012+aa,d);
    float refl=.02+.34*fresnel+.152*highlight+.33*lamp+.044*abs(N.y)+.037*abs(N.z);
    vec3 tint=mix(vec3(.73,.84,.85),vec3(.99,1.,1.),min(1.,highlight+lamp+fresnel+.42*abs(N.y)));
    vec3 rimCol=mix(vec3(.20,.36,.36),vec3(1.),gleam);
    float edge=rim*(.42+.24*gleam);
    if(p.z< -14.){edge=rim*(.62+.31*gleam);rimCol=mix(vec3(.21,.31,.41),vec3(.99,1.,1.),min(1.,gleam*1.6));}
    float opacity=refl+edge*(1.-refl);
    vec3 c=(tint*refl+rimCol*edge*(1.-refl))/max(.001,opacity);
    gl_FragColor=vec4(c,opacity*(gl_FrontFacing?1.:.65));
   }`
 });
 const pane=new T.PlaneGeometry(.67,.67);
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2;
  const panel=mesh(P,pane,glass,.335*Math.sin(a),1.67,.335*Math.cos(a));
  panel.rotation.y=a;panel.renderOrder=10;
 }
 const lid=mesh(P,pane,glass,0,2.005,0);
 lid.rotation.x=-Math.PI/2;lid.renderOrder=10;
}

function mountSlab(T,mesh,ink,P,textures,front,base){
 const w=.252,h=w*1280/761,t=.025;
 const mount=new T.Group();P.add(mount);mount.position.y=base+h/2;
 // Give the narrow acrylic edge a little clearance for fingers and the reticle.
 const target=mesh(mount,new T.BoxGeometry(w+.06,h+.06,t+.03),new T.MeshBasicMaterial({visible:false}),0,0,0);
 target.userData.inspect={front,paired:true};
 function round(w,h,r){
  const a=w/2,b=h/2,s=new T.Shape();
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);
  s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  return s;
 }
 const edge=round(w,h,.010);
 const block=new T.ExtrudeGeometry(edge,{depth:t,bevelSize:.001,bevelThickness:.001,bevelSegments:3});
 // Keep the bevel and side walls only. Each photo is the actual front or back.
 block.setDrawRange(block.groups[1].start,block.groups[1].count);
 mesh(mount,block,new T.MeshPhongMaterial({color:ink(0x605e58),specular:ink(0xdfdcd1),shininess:74}),0,0,-t/2);
 const film=new T.ShapeGeometry(edge);
 const uv=film.attributes.uv,verts=film.attributes.position;
 for(let i=0;i<uv.count;i++)uv.setXY(i,verts.getX(i)/w+.5,verts.getY(i)/h+.5);
 for(const sign of [1,-1]){
  const photo=new T.ShaderMaterial({
   uniforms:{img:{value:textures[sign===1?front:front+1]}},
   vertexShader:'varying vec2 st;varying vec3 N,P;void main(){st=uv;N=mat3(modelMatrix)*normal;P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
   fragmentShader:`varying vec2 st;varying vec3 N,P;uniform sampler2D img;
    void main(){
     vec3 V=normalize(cameraPosition-P);
     float fres=pow(1.-clamp(dot(V,normalize(N)),0.,1.),4.);
     float pool=1.-.085*distance(st,vec2(.5,.8));
     vec3 col=texture2D(img,st).rgb*vec3(1.095,1.071,1.042)*pool;
     gl_FragColor=vec4(mix(col,vec3(.95,.94,.87),.12*fres),1.);
    }`
  });
  const print=mesh(mount,film,photo,0,0,sign*(t/2+.001));
  if(sign<0)print.rotation.y=Math.PI;
 }
}
