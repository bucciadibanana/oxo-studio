import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// A bounded participating-media approximation, sampled in world space.
// The volume is rendered behind the depth-writing anatomy. Desktop only;
// the existing layered haze remains the mobile/low-power alternative.
const volumeVertex=[
 "varying vec3 vWorld;",
 "void main(){vec4 p=modelMatrix*vec4(position,1.0);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}"
].join("\n");
const volumeFragment=[
 "uniform float uAlpha; uniform float uTime; uniform float uMode;",
 "uniform vec3 uCenter; uniform vec3 uRadii; varying vec3 vWorld;",
 "float density(vec3 p){",
 " float r=dot(p,p);",
 " float fold=sin(p.x*7.0+p.y*3.0+sin(p.z*4.0))*cos(p.z*6.0-p.y*4.0);",
 " float detail=sin(p.x*13.0-p.z*11.0+sin(p.y*8.0+uTime*.13));",
 " return max(0.0,1.0-r)*(.65+.18*fold+.08*detail);",
 "}",
 "void main(){",
 " vec3 rd=normalize(vWorld-cameraPosition);",
 " vec3 ro=(cameraPosition-uCenter)/uRadii; vec3 dv=rd/uRadii;",
 " float aa=dot(dv,dv),bb=dot(ro,dv),cc=dot(ro,ro)-1.0;",
 " float disc=bb*bb-aa*cc;if(disc<=0.0)discard;",
 " float root=sqrt(disc);float t0=max(0.0,(-bb-root)/aa),t1=(-bb+root)/aa;",
 " if(t1<=t0)discard;",
 " float dt=(t1-t0)/16.0;float trans=1.0;vec3 radiance=vec3(0.0);",
 " for(int i=0;i<16;i++){",
 "  float t=t0+(float(i)+.5)*dt;vec3 p=ro+dv*t;",
 "  float rho=density(p);",
 "  float shaft=exp(-pow((p.x+p.y*.55+.21)*2.8,2.0)-pow((p.z+.15)*1.25,2.0));",
 "  float halo=exp(-pow((length(p.xz)-.48)*4.0,2.0))*exp(-p.y*p.y*2.8);",
 "  vec3 cool=mix(vec3(.035,.21,.42),vec3(.17,.075,.36),smoothstep(-.85,.85,p.x+uMode*.22));",
 "  vec3 light=cool*(.25+.92*shaft+.22*halo);",
 "  float absorb=1.0-exp(-rho*dt*.22);",
 "  radiance+=trans*light*absorb;trans*=1.0-absorb;",
 " }",
 " gl_FragColor=vec4(radiance*uAlpha,1.0);",
 " #include <colorspace_fragment>",
 "}"
].join("\n");
export function createObservatoryVolume(parent){
 const uniforms={uAlpha:{value:0},uTime:{value:0},uMode:{value:0},uCenter:{value:new T.Vector3()},uRadii:{value:new T.Vector3(5.2,3.8,4.2)}};
 const mat=new T.ShaderMaterial({vertexShader:volumeVertex,fragmentShader:volumeFragment,uniforms,side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const mesh=new T.Mesh(new T.SphereGeometry(1,32,20),mat);parent.add(mesh);
 mesh.visible=false;mesh.renderOrder=1;mesh.frustumCulled=false;
 return {update(time,alpha,mode,compact){
   mesh.visible=!compact&&alpha>.008;
   if(!mesh.visible)return;
   mesh.position.set(0,.35,-.65);mesh.scale.copy(uniforms.uRadii.value);
   uniforms.uCenter.value.copy(mesh.position);uniforms.uTime.value=time;uniforms.uMode.value=mode;uniforms.uAlpha.value=alpha*.70;
 }};
}
function box(g,mat,w,h,d,x=0,y=0,z=0,r=.025){
 const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.4,h*.4,d*.4)),mat);m.position.set(x,y,z);g.add(m);return m;
}
function curve(g,mat,pts,r=.012){
 const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),24,r,6,false),mat);g.add(m);return m;
}
function ring(g,mat,r,t,x=0,y=0,z=0){
 const m=new T.Mesh(new T.TorusGeometry(r,t,8,48),mat);m.position.set(x,y,z);g.add(m);return m;
}
const names=["DOCUMENT INPUT","STRUCTURED RECORD","AUTHORIZATION","TENANT ISOLATION","SERVICE CORE","AUTHENTICATED API"];
function label(kind){
 const c=document.createElement("canvas");c.width=640;c.height=100;
 const ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);
 ctx.fillStyle="#c1dfed";ctx.font="500 28px monospace";ctx.fillText(names[kind],18,40);
 ctx.fillStyle="#78a8c0";ctx.font="19px monospace";ctx.fillText("OXO / "+String(kind+1).padStart(2,"0"),18,76);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
export function createPhysicalExhibit(parent,kind){
 const mesh=new T.Group();parent.add(mesh);
 const materials=[];
 const make=(color,opacity,extra={})=>{
   const m=new T.MeshStandardMaterial({color,metalness:.63,roughness:.31,transparent:true,opacity,depthWrite:false,...extra});
   materials.push([m,opacity]);return m;
 };
 const dark=make(0x1b344c,.78),metal=make(0x8db0c4,.85),glass=make(0x78b5d8,.22,{metalness:.13,roughness:.19}),
 light=make(0x86cde9,.91,{metalness:.24,emissive:0x5495cf,emissiveIntensity:.70}),
 pale=make(0xd0d8d9,.92,{metalness:.08,roughness:.55});
 const bed=box(mesh,dark,1.85,.08,.72,0,-.32,0,.045);
 box(mesh,metal,1.74,.026,.64,0,-.267,0,.012);
 const accent=box(mesh,light,1.34,.012,.018,0,-.244,.30,.004);
 const sculpture=new T.Group();mesh.add(sculpture);sculpture.position.y=.12;
 const animated=[];
 if(kind===0){
   // A miniature document scanner: separate pages and moving optical head.
   for(let i=0;i<3;i++){const page=box(sculpture,pale,.82,.59,.017,-.09+i*.07,-.04+i*.038,-.12+i*.045,.008);page.rotation.z=(i-1)*.065;}
   for(let i=0;i<5;i++)box(sculpture,dark,.53-(i%3)*.07,.014,.006,.02,.15-i*.062,.034,.002);
   const scan=box(sculpture,light,.87,.018,.035,.01,.23,.09,.005);animated.push((t)=>{scan.position.y=.01+.22*Math.sin(t*.85);});
 }else if(kind===1){
   for(let i=0;i<3;i++){
     const card=new T.Group();sculpture.add(card);card.position.set((i-1)*.49,0,-.06+Math.abs(i-1)*-.06);
     box(card,glass,.44,.60,.075);
     for(let j=0;j<4;j++)box(card,light,.29-(j%3)*.045,.021,.013,0,.18-j*.115,.045,.004);
     animated.push(t=>{card.position.y=.04*Math.sin(t*.8+i);});
   }
 }else if(kind===2){
   const s=new T.Shape();s.moveTo(0,.36);s.lineTo(.41,.21);s.lineTo(.35,-.17);s.quadraticCurveTo(.26,-.33,0,-.44);s.quadraticCurveTo(-.26,-.33,-.35,-.17);s.lineTo(-.41,.21);s.closePath();
   const sh=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:2,steps:1}),metal);sculpture.add(sh);sh.position.z=-.03;
   curve(sculpture,light,[[-.17,-.01,.07],[-.045,-.13,.07],[.19,.15,.07]],.027);
 }else if(kind===3){
   for(let i=0;i<3;i++){
     const vault=new T.Group();sculpture.add(vault);vault.position.set((i-1)*.48,0,0);
     box(vault,dark,.40,.65,.38);box(vault,glass,.36,.57,.036,0,0,.21);
     for(let j=0;j<3;j++)box(vault,metal,.26,.09,.02,0,.16-j*.15,.24);
     box(vault,light,.06,.025,.02,.11,.16,.265,.008);
   }
 }else if(kind===4){
   const core=new T.Group();sculpture.add(core);
   box(core,dark,.88,.70,.13);
   box(core,metal,.59,.46,.075,0,0,.09);
   box(core,light,.38,.28,.018,0,0,.141);
   for(let i=0;i<5;i++){for(const s of [-1,1])box(core,metal,.14,.026,.031,s*.50,.24-i*.12,.02);}
   const hoop=ring(core,glass,.52,.014,0,0,.15);animated.push(t=>{hoop.rotation.y=.35*Math.sin(t*.5);});
 }else{
   const pts=[[-.62,.19,0],[.62,.19,0],[-.52,-.22,.04],[.52,-.22,.04]];
   pts.forEach((p,i)=>{
     box(sculpture,glass,.23,.20,.16,...p);
     curve(sculpture,metal,[[0,0,0],[p[0]*.55,p[1]*.50,.09],p],.009);
   });
   const hub=box(sculpture,light,.30,.30,.21,0,0,.05);
   animated.push(t=>{hub.rotation.z=t*.24;});
 }
 const tex=label(kind),labelMat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 const plate=new T.Mesh(new T.PlaneGeometry(1.86,.30),labelMat);plate.position.set(0,-.51,.19);mesh.add(plate);materials.push([labelMat,.92]);
 const leader=new T.Line(new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(new Float32Array(9),3)),new T.LineBasicMaterial({color:0x91bfda,transparent:true,opacity:0,depthWrite:false}));leader.frustumCulled=false;parent.add(leader);
 mesh.visible=false;leader.visible=false;
 return {mesh,leader,tex,update(time,opacity,side){
   materials.forEach(([m,a])=>{m.opacity=a*opacity;});
   sculpture.rotation.y=.16*side+.10*Math.sin(time*.49+kind);
   sculpture.rotation.x=-.06+.04*Math.sin(time*.35+kind);
   animated.forEach(fn=>fn(time));
 }};
}
