import { RingGeometry, CircleGeometry, CylinderGeometry, FogExp2, Mesh, MeshBasicMaterial, Scene, PerspectiveCamera, WebGLRenderer, Group, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, Color, Vector3, MathUtils, BoxGeometry, EdgesGeometry, LineSegments, LineBasicMaterial } from "three";
import { museumScene } from "./portfolioDepthScene";

// A hand-shaped procedural Renaissance study in contrapposto, not a scan of David.
function sculpture() {
  const positions=[], colors=[];
  let seed=381;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const shade=new Color();
  const light=new Vector3(-.55,.8,.65).normalize();
  const normal=new Vector3();
  function point(x,y,z,nx,ny,nz){
    positions.push(x,y,z);
    normal.set(nx,ny,nz).normalize();
    const illumination=Math.max(0,normal.dot(light));
    shade.setHSL(.535+random()*.025,.17+random()*.18,.28+illumination*.46+random()*.19);
    colors.push(shade.r,shade.g,shade.b);
  }
  // Lofted sections with a continuous surface and controlled anatomical relief.
  function loft(sections,count,shape=0){
    const lens=[0];for(let j=1;j<sections.length;j++){let a=sections[j-1],b=sections[j];lens.push(lens[j-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*(a[3]+a[4]+b[3]+b[4])*.25);}
    for(let i=0;i<count;i++){
      const d=random()*lens[lens.length-1];let j=1;while(j<lens.length-1&&lens[j]<d)j++;
      const a=sections[j-1],b=sections[j],t=(d-lens[j-1])/Math.max(.00001,lens[j]-lens[j-1]);
      const [x,y,z,rx,rz]=a.map((v,k)=>v+(b[k]-v)*t);
      const q=random()*Math.PI*2,c=Math.cos(q),ss=Math.sin(q);
      const relief=1+shape*(Math.sin(q*5+y*9)+.35*Math.cos(q*11-y*12));
      point(x+rx*c*relief,y,z+rz*ss*relief,c,0,ss);
    }
  }
  function ellipsoid(cx,cy,cz,rx,ry,rz,count,detail=0){
    for(let i=0;i<count;i++){
      const v=random()*2-1,q=random()*Math.PI*2,r=Math.sqrt(1-v*v),nx=r*Math.cos(q),nz=r*Math.sin(q);
      const n=1+detail*Math.sin(q*19)*Math.cos(v*24);
      point(cx+rx*nx*n,cy+ry*v,cz+rz*nz*n,nx,v,nz);
    }
  }
  // Pelvis, waist, rib cage, shoulder girdle, trapezius, and neck in one surface.
  loft([[-.05,-.38,0,.24,.18],[-.09,-.25,0,.35,.22],[-.08,-.06,-.015,.29,.19],[-.045,.12,0,.27,.19],[0,.31,0,.37,.22],[.025,.49,0,.43,.235],[.045,.63,-.02,.46,.18],[.05,.72,-.025,.25,.135],[.025,.78,0,.125,.12],[.005,.91,.01,.12,.115]],15500,.038);
  // Pectorals, abdominal relief and shoulder muscles are low-profile surface studies.
  for(const sign of [-1,1]){
    ellipsoid(sign*.185+.025,.46,.13,.198,.139,.103,1900,.012);
    ellipsoid(sign*.10-.015,.22,.155,.105,.10,.045,700);
    ellipsoid(sign*.10-.03,.045,.147,.10,.084,.035,550);
    ellipsoid(sign*.095-.055,-.10,.145,.09,.075,.031,450);
  }
  // Head, jaw, brow, nose, lips and ear cartilage.
  loft([[.005,.86,0,.10,.10],[-.012,.92,.035,.15,.13],[-.035,1.00,.025,.19,.16],[-.055,1.11,.005,.215,.185],[-.06,1.25,-.01,.22,.195],[-.06,1.37,-.025,.165,.145],[-.06,1.43,-.025,.03,.04]],8700,.012);
  ellipsoid(-.067,1.11,.174,.046,.09,.064,1000);
  ellipsoid(-.075,1.025,.167,.077,.025,.027,480);
  ellipsoid(-.077,.99,.155,.068,.024,.021,350);
  for(const sign of [-1,1]){
    ellipsoid(-.055+sign*.083,1.19,.158,.079,.031,.034,600);
    ellipsoid(-.055+sign*.098,1.10,.152,.074,.054,.03,520);
    ellipsoid(-.055+sign*.211,1.10,-.005,.037,.075,.049,530);
  }
  // Individually sculpted curls, concentrated on crown and temples.
  for(let i=0;i<78;i++){
    const q=i*2.39996323,v=.12+.86*(i+.5)/78,r=Math.sqrt(1-v*v);
    ellipsoid(-.06+.215*r*Math.cos(q),1.18+.26*v,-.025+.195*r*Math.sin(q),.044,.045,.046,110,.12);
  }
  // Weight-bearing leg, straight; opposite leg bent and offset in contrapposto.
  loft([[-.23,-.27,0,.19,.19],[-.25,-.43,0,.19,.18],[-.25,-.62,.015,.15,.15],[-.25,-.81,.035,.109,.106],[-.25,-.91,.03,.115,.115],[-.26,-1.07,-.005,.125,.13],[-.27,-1.25,0,.078,.09],[-.27,-1.39,.015,.064,.071]],8500,.045);
  loft([[.14,-.25,0,.18,.18],[.19,-.45,.065,.17,.17],[.24,-.64,.13,.135,.14],[.28,-.80,.16,.106,.11],[.31,-.92,.09,.111,.115],[.35,-1.10,-.035,.112,.12],[.39,-1.28,-.09,.07,.08],[.39,-1.39,-.08,.06,.065]],8200,.042);
  ellipsoid(-.27,-1.43,.10,.105,.07,.19,1900);
  ellipsoid(.39,-1.43,.015,.10,.07,.17,1700);
  // Arms: right arm descending beside the body; left arm bent towards the shoulder.
  loft([[.43,.58,0,.13,.14],[.49,.47,0,.14,.13],[.53,.28,.015,.12,.115],[.55,.10,.025,.085,.085],[.56,-.02,.035,.104,.09],[.56,-.19,.055,.086,.073],[.55,-.33,.07,.055,.057]],5900,.04);
  ellipsoid(.55,-.40,.07,.075,.12,.052,1000);
  for(let i=0;i<4;i++)ellipsoid(.504+i*.032,-.48-i*.009,.078,.018,.065,.022,270);
  loft([[-.39,.57,-.015,.14,.145],[-.49,.44,-.01,.13,.12],[-.59,.27,.02,.108,.105],[-.65,.18,.055,.087,.09],[-.66,.25,.13,.098,.087],[-.60,.43,.18,.084,.075],[-.48,.61,.18,.058,.06]],5900,.04);
  ellipsoid(-.43,.67,.18,.085,.11,.056,1300);
  for(let i=0;i<4;i++)ellipsoid(-.49+i*.035,.72,.205,.018,.063,.021,270);
  const geometry=new BufferGeometry();
  geometry.setAttribute("position",new Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new Float32BufferAttribute(colors,3));
  return new Points(geometry,new PointsMaterial({size:.0125,vertexColors:true,transparent:true,opacity:1,depthWrite:false,sizeAttenuation:true}));
}
function gallery(){
 const group=new Group();
 const stone=new MeshBasicMaterial({color:0x142029});
 const floor=new MeshBasicMaterial({color:0x0b141c});
 const edge=new LineBasicMaterial({color:0x7197aa,transparent:true,opacity:.58});
 const light=new LineBasicMaterial({color:0xa0e7f2,transparent:true,opacity:.82});
 const glow=new MeshBasicMaterial({color:0x86cbdc,transparent:true,opacity:.68});
 function block(x,y,z,w,h,d,material=edge,surface=stone){
  const g=new BoxGeometry(w,h,d);
  const mesh=new Mesh(g,surface);mesh.position.set(x,y,z);group.add(mesh);
  const lines=new LineSegments(new EdgesGeometry(g),material);lines.position.copy(mesh.position);group.add(lines);
 }
 block(0,-1.92,-69,7,.16,139,edge,floor);
 block(0,3.8,-69,7,.15,139);
 for(const side of [-1,1]){
  block(side*3.48,.9,-69,.14,5.6,139);
  for(let i=0;i<48;i++){
   const z=-2-i*2.85;
   block(side*2.85,.88,z,.36,5.4,.42);
   block(side*2.85,-1.61,z,.72,.44,.84);
   block(side*2.85,3.4,z,.82,.32,.88);
   block(side*3.18,.55,z-1.1,.10,1.9,1.30,light);
   block(side*2.98,2.95,z-.9,.055,.05,.95,light,glow);
  }
  block(side*2.7,3.35,-69,.035,.035,138,light,glow);
  block(side*2.65,-1.81,-69,.018,.018,138,edge);
  block(side*1.1,-1.80,-69,.018,.018,138,light,glow);
  for(let i=0;i<48;i++){const z=-2-i*2.85;block(side*2.87,2.25,z,.46,.035,.56,light,glow);}
 }
 for(let i=0;i<71;i++)block(0,-1.81,-i*1.95,6.65,.018,.025,edge);
 for(let i=0;i<48;i++)block(0,3.34,-2-i*2.85,6,.22,.35);
 // Monumental sculpture gallery: architectural space, not a decorative stage.
 block(0,-1.92,-150,16,.16,24,edge,floor);
 block(0,7.6,-150,16,.16,24);
 block(0,2.7,-162,16,9.3,.22);
 for(const side of [-1,1]){
  block(side*7.9,2.7,-150,.18,9.3,24);
  // Return walls frame the entrance without closing the central passage.
  block(side*5.7,2.7,-138.7,4.35,9.3,.22);
  for(let i=0;i<5;i++){
   const z=-141-i*4.3;
   block(side*6.45,2.25,z,.58,8.1,.72);
   block(side*6.45,-1.52,z,1.10,.60,1.22);
   block(side*6.45,6.35,z,1.18,.38,1.28);
   // Recessed display panels and restrained museum lighting.
   if(i<4){
    block(side*7.72,1.18,z-2.1,.12,3.8,2.55,edge);
    block(side*7.59,3.26,z-2.1,.12,.06,2.10,light,glow);
    block(side*7.55,-.88,z-2.1,.10,.045,2.12,edge);
   }
  }
  block(side*6.35,6.05,-150,.045,.045,23,light,glow);
  block(side*4.2,-1.80,-150,.025,.02,23,edge);
 }
 // Continuous vaulted ribs overhead, echoed by the apse behind the David.
 const ribs=[];
 for(const z of [-139,-144,-149,-154,-159]){
  for(const r of [6.45,6.7]){
   for(let j=0;j<64;j++){
    const a=Math.PI*j/64,b=Math.PI*(j+1)/64;
    ribs.push(Math.cos(a)*r,.55+Math.sin(a)*r,z,Math.cos(b)*r,.55+Math.sin(b)*r,z);
   }
  }
 }
 const vault=new BufferGeometry();vault.setAttribute("position",new Float32BufferAttribute(ribs,3));
 group.add(new LineSegments(vault,new LineBasicMaterial({color:0x7197aa,transparent:true,opacity:.58})));
 for(const x of [-4.6,-3.05,3.05,4.6]){
  block(x,1.8,-160.9,.45,7.2,.7);
  block(x,-1.5,-160.9,.82,.62,1.05);
  block(x,5.55,-160.9,.85,.38,1.05);
 }
 // Rectangular stone pedestal, with a second tier that meets the sculpture's feet.
 block(0,-1.65,-150.2,2.55,.38,2.10,edge,stone);
 block(0,-1.28,-150.2,2.20,.36,1.80,edge,stone);
 block(0,-1.055,-150.2,2.30,.09,1.90,edge,stone);
 // Exhibition floor joints continue the axial perspective into the chamber.
 for(let i=0;i<13;i++)block(0,-1.83,-139-i*1.7,15.6,.012,.018,edge,floor);
 for(const x of [-6,-3,3,6])block(x,-1.82,-150,.015,.012,23,edge,floor);
 return group;
}
export function mountMuseumJourney(canvas){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setClearColor(0,0);
  const scene=new Scene(), camera=new PerspectiveCamera(42,1,.05,200);
  scene.fog=new FogExp2(0x080f16,.024);
  const architecture=museumScene();
  scene.add(architecture.object);
  const corridor=gallery();scene.add(corridor);
  const statue=new Group();
  const cloud=sculpture();statue.add(cloud);
  let disposed=false;
  fetch("/models/david-points.bin").then(r=>{if(!r.ok)throw Error("David unavailable");return r.arrayBuffer();}).then(buffer=>{
    if(disposed||buffer.byteLength!==420000*16)return;
    const source=new Float32Array(buffer), count=canvas.clientWidth<768?180000:420000;
    const positions=new Float32Array(count*3), colors=new Float32Array(count*3);
    for(let i=0;i<count;i++){const j=i*4,k=i*3;positions[k]=source[j];positions[k+1]=source[j+1];positions[k+2]=source[j+2];const shade=source[j+3];colors[k]=shade*.75;colors[k+1]=shade*.90;colors[k+2]=shade;}
    const geometry=new BufferGeometry();geometry.setAttribute("position",new Float32BufferAttribute(positions,3));geometry.setAttribute("color",new Float32BufferAttribute(colors,3));cloud.geometry.dispose();cloud.geometry=geometry;cloud.material.size=canvas.clientWidth<768?.009:.006;cloud.material.depthWrite=true;draw();
  }).catch(()=>{});
  const baseGeometry=new BoxGeometry(1.05,.17,.85);
  const baseEdges=new EdgesGeometry(baseGeometry);baseGeometry.dispose();
  const base=new LineSegments(baseEdges,new LineBasicMaterial({color:0x89b2c7,transparent:true,opacity:.65}));
  base.position.y=-1.52;statue.add(base);scene.add(statue);
  statue.visible=false;
  let progress=0, visible=true;
  const smooth=(a,b,t)=>MathUtils.smoothstep(t,a,b);
  function draw(){
    if(!visible)return;
    const enter=smooth(.05,.23,progress), walk=MathUtils.clamp((progress-.23)/.68,0,1), reveal=smooth(.855,.925,progress), arrival=smooth(.86,.95,progress);
    architecture.object.visible=progress<.25;
    const architectureFade=1-smooth(.18,.25,progress);
    architecture.object.traverse(node=>{if(node.material){const ms=Array.isArray(node.material)?node.material:[node.material];ms.forEach(m=>{if(m.userData.journeyOpacity===undefined)m.userData.journeyOpacity=m.opacity;m.transparent=true;m.opacity=m.userData.journeyOpacity*architectureFade;});}});
    architecture.object.rotation.set(.16*(1-enter),-.52*(1-enter),.015*(1-enter));
    architecture.object.position.set(0,0,1.5);
    corridor.visible=progress>.10;
    statue.visible=progress>.855;
    const portrait=camera.aspect<.85;
    statue.position.set(0,1.32,-150.2);
    statue.scale.setScalar(1.55);
    statue.rotation.y=-.14+arrival*.20;
    cloud.material.opacity=reveal;
    cloud.material.depthWrite=reveal>.97;
    const total=cloud.geometry.getAttribute("position").count;
    cloud.geometry.setDrawRange(0,Math.floor(total*Math.max(.02,smooth(.855,.925,progress))));
    base.material.opacity=0;
    const cameraZ=12-10*enter-135*walk-(portrait ? 8.5 : 10.1)*arrival;
    const envelope=Math.sin(walk*Math.PI);
    const sway=Math.sin(walk*Math.PI*5)*(portrait?.045:.13)*envelope;
    const drift=Math.sin(walk*Math.PI*12)*.022*envelope;
    const field=(portrait?58:42)+smooth(.10,.25,progress)*(portrait?5:7)+arrival*(portrait?2:5);
    if(Math.abs(camera.fov-field)>.01){camera.fov=field;camera.updateProjectionMatrix();}
    camera.position.set(sway+(portrait?0:-.65*arrival),.42+drift+.25*arrival,cameraZ);
    camera.lookAt(new Vector3(sway*.35-(portrait?0:.85*arrival),.42+1.35*arrival,cameraZ-10));
    camera.rotateZ(Math.sin(walk*Math.PI*5)*.009*envelope);
    renderer.render(scene,camera);
  }
  function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,w<768?1.25:1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.85?58:42;camera.updateProjectionMatrix();draw();}
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)draw();});io.observe(canvas);
  resize();
  return {update(value){progress=value;draw();},dispose(){disposed=true;ro.disconnect();io.disconnect();const materials=new Set(), geometries=new Set();scene.traverse(node=>{if(node.geometry)geometries.add(node.geometry);if(node.material)materials.add(node.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();}};
}
