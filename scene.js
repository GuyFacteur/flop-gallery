'use strict';
async function buildHall(canvas) {
 const T=THREE;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=T.LinearSRGBColorSpace;
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(64,1,.033,110+mewExtra);
 eye.rotation.order='YXZ';
 const mirror=new T.PerspectiveCamera(),reflected=new T.WebGLRenderTarget(768,512,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 scene.background=new T.Color(.94,.955,.985);
 const sky=new T.Mesh(new T.SphereGeometry(72+mewExtra,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 dir; void main(){vec3 v=normalize(dir);float t=smoothstep(.22,1.,v.y);vec3 c=mix(vec3(1.,.992,.965),vec3(.76,.853,.947),t);float glow=pow(max(0.,dot(v,normalize(vec3(.78,1.,.54)))),9.);gl_FragColor=vec4(c+glow*vec3(.25,.19,.115),1.);}'
 }));
 scene.add(sky);
 const [baked]=await Promise.all([new T.TextureLoader().loadAsync('light.jpg'),document.fonts.load('600 90px Jakarta')]);
 baked.generateMipmaps=false;baked.minFilter=T.LinearFilter;
 const size=512,ns=new Uint8Array(size*size);
 let seed=298427;
 for(let i=0;i<ns.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;ns[i]=seed>>>24}
 const grain=new T.DataTexture(ns,size,size,T.RedFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;grain.minFilter=T.LinearMipMapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
 const verts=`
 varying vec2 st;
 varying vec3 p;
 varying vec3 n;
 varying vec4 projected;
 void main(){
   st=uv;p=position;n=normal;
   projected=projectionMatrix*modelViewMatrix*vec4(position,1.);
   gl_Position=projected;
 }`;
 const frag=`
 uniform sampler2D bake;
 uniform sampler2D grain;
 uniform sampler2D reflected;
 varying vec2 st;
 varying vec3 p;
 varying vec3 n;
 varying vec4 projected;
 float plinthZ(float z){
   return z+16.395+3.55*clamp(floor((-z-16.395)/3.55+.5),0.,${(mewEntrance.length/2-1).toFixed(1)});
 }
 float noise2(vec2 xy){return texture2D(grain,xy/512.).r-.5;}
 float line(float x,float width){
   float pixel=max(fwidth(x),.0001);
   return 1.-smoothstep(width-pixel*.5,width+pixel*.5,abs(fract(x+.5)-.5));
 }
 void main(){
   vec2 axis=abs(n.y)>.9?p.xz:vec2(dot(p,vec3(n.z,0.,-n.x)),p.y);
   vec2 of=vec2(.00033,0.);
   vec3 base=texture2D(bake,st).rgb*.36;
   base+=.16*(texture2D(bake,st+of).rgb+texture2D(bake,st-of).rgb+texture2D(bake,st+of.yx).rgb+texture2D(bake,st-of.yx).rgb);
   float fine=noise2(axis*270.);
   float cloud=noise2(axis*1.6)+.48*noise2(axis*5.2)+.32*noise2(axis*17.);
   float dist=length(cameraPosition-p);
   vec3 col=base;
   #if defined(FLOOR) || defined(MEWFLOOR) || defined(ARENA)
     vec2 grid=p.xz/1.82+vec2(.32,.44);
     vec2 screen=projected.xy/projected.w*.5+.5;
     vec2 bump=vec2(noise2(axis*18.),noise2(axis*18.+75.))*.005+vec2(noise2(axis*7.),noise2(axis*7.+75.))*.003;
     vec3 reflectCol=texture2D(reflected,clamp(vec2(screen.x,1.-screen.y)+bump,.01,.99),3.7).rgb;
     float f=pow(1.-clamp(cameraPosition.y/dist,0.,1.),3.);
     col=mix(col,reflectCol,.075+f*.23);
     col+=.027*cloud+.05*fine+.029*noise2(axis*88.)+.015*noise2(floor(grid)*3.);
     col*=1.-.145*max(line(grid.x,.00077),line(grid.y,.00077));
     #ifdef FLOOR
     float jamb=length(vec2(max(1.70-abs(p.x+3.3),0.),14.+p.z));
     col*=.83+.17*smoothstep(0.,.21,min(10.-abs(p.x),min(12.-p.z,jamb)));
     #else
     vec2 local=p.xz+vec2(3.3,${(32.9+mewExtra).toFixed(3)});
     float side=abs(local.x),r=length(local);
     #ifdef ARENA
      col=col*.78+reflectCol*.116;
      float white=max(1.-smoothstep(.032,.042,abs(r-.78)),1.-smoothstep(.034,.047,abs(r-2.27)));
      white=max(white,(1.-smoothstep(.054,.065,abs(local.y)))*smoothstep(.99,1.,r)*(1.-smoothstep(2.24,2.25,r)));
      white=max(white,1.-smoothstep(.018,.026,abs(r-1.0)));
      col=mix(col,vec3(.86,.88,.94),white*.86);
      vec2 wing=vec2(abs(local.x)-2.08,local.y-2.25);
      float halo=length(wing);
      vec3 accent=local.x<0.?vec3(.39,.94,1.):vec3(1.,.51,.71);
      col+=accent*.23*exp(-1.85*halo*halo);
      col=mix(col,accent,1.-smoothstep(.007,.015,abs(halo-.72)));
      col*=.55+.45*smoothstep(.0,.18,length(max(abs(wing)-.335,0.)));
      float seam=abs(r-2.52);
      col=mix(col,vec3(.93,.08,.19),1.-smoothstep(.069,.08,seam));
      col+=vec3(.16,.01,.042)*exp(-9.*seam);
      col+=vec3(.19,.097,.18)*exp(-43.*abs(r-2.71));
      col*=.64+.36*smoothstep(.0,.17,length(max(abs(local)-.335,0.)));
     #else
      col*=.82+.18*smoothstep(0.,.30,3.8-side);
      vec2 plinth=abs(vec2(side-2.15,plinthZ(p.z)));
      col+=vec3(.09,.073,.06)*exp(-1.7*dot(plinth,plinth));
      col*=.55+.45*smoothstep(0.,.26,length(max(plinth-.335,0.)));
      col+=vec3(.18,.051,.098)*exp(-4.*abs(side-3.6));
     #endif
     #endif
     float edge=length(max(abs(p.xz-vec2(-2.625,-2.27))-vec2(3.925,.35),0.));
     col*=.75+.25*smoothstep(0.,.28,edge);
   #elif defined(SLATS) || defined(WOOD)
     #ifdef SLATS
      float angle=atan(p.z+3.4,p.x-8.7);
      float u=angle*37.24226;
      vec2 timber=vec2(u*6.,p.y*.84);
      float plank=noise2(vec2(floor(u)*4.3,1.));
      float relief=1.-.63*line(u,.12)+.12*line(u-.17,.04)-.16*line(u+.18,.05);
      col*=relief*(1.+plank*.33)*(.74+.26*smoothstep(0.,.24,p.y))*(.77+.23*smoothstep(0.,.13,6.2-p.y));
     #else
      vec2 timber=vec2((abs(n.y)>.8?p.z:p.y)*105.,p.x*1.8+p.z*.8);
      col*=1.-.4*line((p.z-1.49)/.164,.012);
     #endif
     float fibers=noise2(timber*3.+vec2(.6*noise2(timber*.25),0.));
     col*=1.+.18*noise2(timber)+.135*fibers+.09*fine;
   #elif defined(MEWWALL)
     col+=.015*cloud+.03*fine;
     col+=vec3(.26,.044,.12)*exp(-3.9*p.y);
   #elif defined(PORCELAIN)
     col=mix(col,vec3(dot(col,vec3(.30,.59,.11))),.68)+.01*fine;
     col*=.84+.16*smoothstep(0.,.042,p.y);
     if(n.y>.9){
       vec2 q=p.z< -14.?abs(p.zx+vec2(${(32.9+mewExtra).toFixed(3)},3.3)):abs(p.xz-vec2(-8.15,5.55));
       col*=.88+.12*smoothstep(.0,.015,.335-max(q.x,q.y));
       if(p.z< -14.&&p.z> ${(mewEntrance.at(-1).z-bayLength/2).toFixed(3)})q=abs(vec2(abs(p.x+3.3)-2.15,plinthZ(p.z)));
       if(p.z< -${(29.6+mewExtra).toFixed(3)} && p.z> -${(31.7+mewExtra).toFixed(3)})q=abs(vec2(abs(p.x+3.3)-2.08,p.z+${(30.65+mewExtra).toFixed(3)}));
       vec2 foot=max(abs(q-vec2(.0,.084))-vec2(.035,.015),vec2(0.));
       col*=.76+.24*smoothstep(.0,.019,length(foot));
     }
   #elif defined(SIGN) || defined(PLASTER)
     col+=.017*cloud+.041*fine+.014*noise2(axis*82.);
     col*=.89+.11*smoothstep(.0,.32,p.y);
     if(p.y<.024)col*=.4;
     #ifdef PLASTER
       if(abs(n.y)<.2){
        vec2 panels=axis/vec2(2.5,1.55);
        col*=1.-.063*max(line(panels.x,.0009),line(panels.y,.00095));
        vec2 tie=abs(fract(panels)-.5)-vec2(.36,.31);
        float hole=length(tie*vec2(2.5,1.55));
        col*=1.-.27*(1.-smoothstep(.009,.021+dist*.0005,hole));
       }
     #endif
   #endif
   gl_FragColor=vec4(clamp((col-.5)*1.07+.523,0.,1.),1.);
 }`;
 const batches=new Map(),floors=[],walls=[];
 for(const [surface,vs,uv] of gallerySurfaces()){
  const name=surface==='night'&&vs.every(v=>v[1]===0)?'arena':surface;
  if(!batches.has(name))batches.set(name,{points:[],coords:[],indices:[]});
  const {points,coords,indices}=batches.get(name),k=points.length;
  points.push(...vs);coords.push(...uv);indices.push(k,k+1,k+2,k,k+2,k+3);
 }
 for(const [name,{points,coords,indices}] of batches){
  const ground=['floor','mewfloor','arena'].includes(name);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(coords.flat(),2));
  g.setIndex(indices);g.computeVertexNormals();
  const material=new T.ShaderMaterial({
   defines:{[name.toUpperCase()]:1},uniforms:{bake:{value:baked},grain:{value:grain},reflected:{value:ground?reflected.texture:null}},vertexShader:verts,fragmentShader:frag
  });
  const mesh=new T.Mesh(g,material);scene.add(mesh);if(ground)floors.push(mesh);
  if(!ground)walls.push(mesh);
 }
 await hangExhibition(T,scene,renderer);
 const targets=[],ray=new T.Raycaster();
 scene.traverse(o=>{if(o.userData.inspect)targets.push(o)});
 function pick(x=0,y=0){
  ray.setFromCamera({x,y},eye);
  ray.far=14;
  const [hit]=ray.intersectObjects(targets,false);
  if(!hit)return null;
  ray.far=hit.distance-.01;
  if(ray.intersectObjects(walls,false).length)return null;
  const item=hit.object.userData.inspect;
  return {...item,back:item.paired&&hit.object.worldToLocal(eye.position.clone()).z<0};
 }
 let normalFov=64;
 function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3000000/(w*h))));
  renderer.setSize(w,h,false);eye.aspect=w/h;
  normalFov=eye.aspect<1?Math.max(79,Math.min(101,2*Math.atan(.41/eye.aspect)*180/Math.PI)):64;
  eye.fov=normalFov;eye.updateProjectionMatrix();
  reflected.setSize(Math.ceil(w*.52),Math.ceil(h*.52));
 }
 resize();
 const look=new T.Vector3(),up=new T.Vector3();
 function draw(pos,yaw,pitch,zoom=1){
  if(eye.fov!==normalFov/zoom){eye.fov=normalFov/zoom;eye.updateProjectionMatrix()}
  eye.position.copy(pos);eye.rotation.set(pitch,yaw,0,'YXZ');
  eye.updateMatrixWorld();
  eye.getWorldDirection(look);look.y*=-1;
  mirror.position.copy(pos);mirror.position.y*=-1;
  up.set(0,1,0).applyQuaternion(eye.quaternion);up.x*=-1;up.z*=-1;
  mirror.up.copy(up);mirror.lookAt(look.add(mirror.position));mirror.projectionMatrix.copy(eye.projectionMatrix);
  for(const floor of floors)floor.visible=false;
  renderer.setRenderTarget(reflected);renderer.render(scene,mirror);
  renderer.setRenderTarget(null);
  for(const floor of floors)floor.visible=true;
  renderer.render(scene,eye);
 }
 return {draw,resize,pick};
}
