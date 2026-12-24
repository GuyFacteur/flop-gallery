'use strict';
// Van Gogh, The Starry Night, 1889. Public domain, MoMA / Google Art Project.
// https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg
const artworkFiles=['art/nuit.jpg','art/amphinobi.jpg','art/charkos-1.jpg','art/charkos-2.jpg','art/charkos-3.jpg','art/pikachu-front.jpg','art/pikachu-back.jpg','art/mew-front.jpg','art/mew-back.jpg','art/fusion-front.jpg','art/fusion-back.jpg','art/zenith-front.jpg','art/zenith-back.jpg','art/duo.png','art/jp151-front.jpg','art/jp151-back.jpg','art/svp053-front.jpg','art/svp053-back.jpg','art/upc205-front.jpg','art/upc205-back.jpg','art/fr205-front.jpg','art/fr205-back.jpg','art/quatuor.png','art/holo-front.jpg','art/holo-back.jpg','art/shiny-front.jpg','art/shiny-back.jpg','art/celebrations.png','art/movie-front.jpg','art/movie-back.jpg','art/brillant-front.jpg','art/brillant-back.jpg','art/celeste.png','art/bubble-front.jpg','art/bubble-back.jpg','art/alt251-front.jpg','art/alt251-back.jpg','art/finale.png','art/rayquaza-front.jpg','art/rayquaza-back.jpg','art/demolosse-front.jpg','art/demolosse-back.jpg'];
async function hangExhibition(T,scene,renderer){
 const loader=new T.TextureLoader();
 const textures=await Promise.all(artworkFiles.map(url=>loader.loadAsync(url)));
 const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 textures.forEach(t=>{t.anisotropy=aniso});
 // Materials in this gallery are displayed in the same space as the baked light.
 const ink=hex=>new T.Color().setRGB((hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255);
 function flat(hex){return new T.MeshBasicMaterial({color:ink(hex)})}
 function mesh(parent,g,m,x=0,y=0,z=0){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);return obj;
 }
 function group(x,y,z,angle=0){
  const o=new T.Group();o.position.set(x,y,z);o.rotation.y=angle;scene.add(o);return o;
 }
 function windowUV(w,h,image,rect){
  const [x,y,a,b]=rect,g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
   uv.setXY(i,(x+a*uv.getX(i))/image.width,1-(y+b*(1-uv.getY(i)))/image.height);
  }
  return g;
 }
 // Contours taken from the supplied wordmark, including counters.
 const brand=group(-2.625,2.2,-1.92);
 const satin=new T.ShaderMaterial({
  vertexShader:'varying vec3 N,P;void main(){N=mat3(modelMatrix)*normal;P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
  fragmentShader:`varying vec3 N,P;void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-P),l=normalize(vec3(.78,1.,.54));
   float face=abs(n.z);
   float a=.048+.034*(1.-face)+(.19-.16*face)*max(dot(n,l),0.);
   a+=.21*pow(max(dot(n,normalize(l+v)),0.),36.)+.085*pow(1.-abs(dot(n,v)),4.);
   gl_FragColor=vec4(a*vec3(1.,.974,.943),1.);
  }`
 });
 for(const [outer,...holes] of glyphs){
  const vectors=path=>path.map(p=>new T.Vector2(...p));
  const shape=new T.Shape(vectors(outer));
  shape.holes=holes.map(h=>new T.Path(vectors(h)));
  const upper=outer[0][1]>-.2,bevel=upper?.003:.0014;
  const body=new T.ExtrudeGeometry(shape,{depth:(upper?.105:.055)-bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3});
  mesh(brand,body,satin);
 }
 const black=flat(0x151412),rim=flat(0x272522),lip=flat(0x514b43),warm=flat(0x8e7655);
 const rail=[flat(0x211f1c),flat(0x383531),flat(0x514e49),flat(0x10100f),rim,black];
 function shadow(parent,w,h){
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{halfSize:{value:new T.Vector2(w/2,h/2)}},
   vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 p;uniform vec2 halfSize;
    float box(vec2 a){vec2 d=abs(a)-halfSize;return length(max(d,0.))+min(max(d.x,d.y),0.);}
    void main(){
     float d=box(p+vec2(.012,.065));
     float a=.27*(1.-smoothstep(-.095,.13,d))+.28*(1.-smoothstep(-.025,.046,box(p+vec2(0.,.021))));
     gl_FragColor=vec4(.066,.041,.018,a);
    }`
  });
  mesh(parent,new T.PlaneGeometry(w+.5,h+.5),material,0,0,.002);
 }
 const frameScale=.70,spacing=.78;
 function picture({parent,x,y,w,file,rect,bronze=false}){
  const h=w*rect[3]/rect[2],edge=.024,gap=.011,W=w+2*(edge+gap),H=h+2*(edge+gap);
  const a=new T.Group();
  a.position.set(x*spacing,1.69+(y-1.69)*frameScale,0);
  a.scale.setScalar(frameScale);
  parent.add(a);
  const bar=(ww,hh,d,m,xx,yy,zz)=>mesh(a,new T.BoxGeometry(ww,hh,d),m,xx,yy,zz);
  shadow(a,W,H);
  bar(W-.024,H-.024,.042,black,0,0,.035);
  bar(w,h,.031,rail,0,0,.067);
  for(const s of [-1,1]){
   bar(W,edge,.095,rail,0,s*(H-edge)/2,.063);
   bar(edge,H-2*edge,.095,rail,s*(W-edge)/2,0,.063);
   bar(W-.012,.003,.001,lip,0,s*(H-.012)/2,.111);
   bar(.003,H-.012,.001,lip,s*(W-.012)/2,0,.111);
   bar(w+.009,.004,.012,bronze?warm:lip,0,s*(h+.004)/2,.081);
   bar(.004,h,.012,bronze?warm:lip,s*(w+.004)/2,0,.081);
  }
  const map=textures[file],surface=windowUV(w,h,map.image,rect);
  const print=new T.ShaderMaterial({
   uniforms:{picture:{value:map}},
   vertexShader:`varying vec2 st;varying vec3 sight;varying vec3 norm;
    void main(){st=uv;vec4 world=modelMatrix*vec4(position,1.);sight=cameraPosition-world.xyz;
      norm=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*world;}`,
   fragmentShader:`uniform sampler2D picture;varying vec2 st;varying vec3 sight;varying vec3 norm;
    void main(){vec3 v=normalize(sight);
     vec3 col=texture2D(picture,st).rgb;
     float f=pow(1.-clamp(dot(v,normalize(norm)),0.,1.),4.);
     float glare=.004+.064*f+.014*smoothstep(.04,.55,-v.y);
     gl_FragColor=vec4(mix(col,vec3(1.,.959,.89),glare),1.);
    }`
  });
  const image=mesh(a,surface,print,0,0,.101);
  // Only the panels with a visible card have a detail view.
  if((file===1&&x===0)||file===2||file===3)image.userData.inspect={front:file,paired:false};
 }
 function plaque(parent,x,y,title,text){
  const board=document.createElement('canvas');board.width=960;board.height=348;
  const c=board.getContext('2d');c.fillStyle='#f6f3eb';c.fillRect(0,0,960,348);
  c.fillStyle='#161514';c.font='700 75px Jakarta, sans-serif';c.fillText(title,48,127,864);
  c.font='500 47px Jakarta, sans-serif';c.fillText(text,50,222);
  const map=new T.CanvasTexture(board);map.anisotropy=aniso;
  mesh(parent,new T.BoxGeometry(.44,.16,.012),flat(0x807970),x,y,.007);
  mesh(parent,new T.PlaneGeometry(.44,.16),new T.MeshBasicMaterial({map}),x,y,.0135);
 }
 const amph=group(3.45,0,-14);
 // Keep the side panels at the proportions visible in the original composition.
 picture({parent:amph,x:-2.13,y:1.55,w:.967,file:1,rect:[0,629,316,763]});
 picture({parent:amph,x:0,y:1.69,w:1.71,file:1,rect:[778,716,558,487]});
 picture({parent:amph,x:2.05,y:1.69,w:.838,file:1,rect:[1774,715,274,487]});
 plaque(amph,2.05*spacing+.454*frameScale+.43,1.45,'Amphinobi ★','FLOP. gallery');
 const charkos=group(-10,0,-7.91,Math.PI/2);
 // Local +X points towards -Z. This is left to right from the viewing area.
 for(let i=0;i<3;i++)picture({parent:charkos,x:(i-1)*3.43,y:1.69,w:3.03,file:i+2,rect:[254,603,1541,823],bronze:true});
 plaque(charkos,3.43*spacing+1.55*frameScale+.43,1.45,'The Stolen Charkos','Triptyque   /   FLOP. gallery');
 const lightEnd=flat(0xfff6d8),housing=flat(0x292824);
 function lamp(x,z,dx,dz){
  mesh(scene,new T.CylinderGeometry(.021,.021,.17,12),black,x,6.065,z);
  const g=group(x,5.95,z);
  g.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),new T.Vector3(dx,-3.86,dz).normalize());
  mesh(g,new T.CylinderGeometry(.09,.09,.27,28),housing,0,-.045,0);
  mesh(g,new T.CylinderGeometry(.073,.073,.008,28),lightEnd,0,-.182,0);
 }
 for(const x of [1.32,3.45,5.50])lamp(x,-11.4,(3.45-x)*(1-spacing),-2.6);
 for(const z of [-4.48,-7.91,-11.34])lamp(-7.4,z,-2.6,(-7.91-z)*(1-spacing));
 lamp(-7.96,5.55,-2.04,0);
 const wall=group(-10,2.27-1.69,5.55,Math.PI/2);
 picture({parent:wall,x:0,y:1.69,w:2.08/frameScale,file:0,rect:[150,7,1200,1504],bronze:true});
 plaque(wall,1.47,.97,'La Nuit étoilée','Van Gogh   /   1889   /   Détail');
 const podium=group(-8.15,0,5.55,Math.PI/2);
 displayCase({T,mesh,flat,ink,scene,podium,textures,aniso});
 for(const {x,z,sign,front,file,tile,title,caption} of mewEntrance){
  const angle=-sign*Math.PI/2;
  const panel=group(-3.3+sign*3.8,.59,z,angle);
  const art=textures[file].image, w=art.width/2,h=art.height/(file!==22?1:2);
  const pad=file!==22?0:6;
  const width=file!==22?w-16:(h-2*pad)*.735;
  const center=tile===3?.425:.5;
  picture({parent:panel,x:0,y:1.69,w:1.94/frameScale,file,
   rect:[(tile%2+center)*w-width/2,Math.floor(tile/2)*h+pad,width,h-2*pad]});
  plaque(panel,-sign*1.31,.91,title,caption);
  displayCase({T,mesh,flat,ink,scene,podium:group(x,0,z,angle),textures,aniso,front});
 }
 // Full-height landscape panels in the last corridor bay, before the arena.
 for(const {x,z,sign,front} of finalists){
  const angle=-sign*Math.PI/2, art=textures[37].image;
  const panel=group(-3.3+sign*3.8,.66,z,angle);
  const half=art.width/2;
  picture({parent:panel,x:0,y:1.69,w:3.04/frameScale,file:37,
   rect:[(sign<0?0:half)+4,0,half-8,art.height]});
  displayCase({T,mesh,flat,ink,scene,podium:group(x,0,z,angle),textures,aniso,front});
 }
 // On the two existing easels, facing the entrance.
 for(const [side,front] of [[-1,38],[1,40]]){
  const stand=group(8.7-.55-.035,0,-3.4+side*1.16,-Math.PI/2);
  mountSlab(T,mesh,ink,stand,textures,front,1.237);
 }
 mewGallery({T,scene,mesh,group,flat,ink,textures,aniso});
}
