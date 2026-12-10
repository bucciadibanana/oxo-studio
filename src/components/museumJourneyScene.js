import { Mesh, MeshBasicMaterial, Scene, PerspectiveCamera, WebGLRenderer, Group, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, Color, Vector3, MathUtils, BoxGeometry, EdgesGeometry, LineSegments, LineBasicMaterial } from "three";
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
 const stone=new MeshBasicMaterial({color:0x101b23,transparent:true,opacity:.94});
 const edge=new LineBasicMaterial({color:0x7197aa,transparent:true,opacity:.50});
 const light=new LineBasicMaterial({color:0xa0e7f2,transparent:true,opacity:.75});
 function block(x,y,z,w,h,d,material=edge){
  const g=new BoxGeometry(w,h,d);
  const mesh=new Mesh(g,stone);mesh.position.set(x,y,z);group.add(mesh);
  const lines=new LineSegments(new EdgesGeometry(g),material);lines.position.copy(mesh.position);group.add(lines);
 }
 block(0,-1.92,-12,7,.16,25);
 block(0,3.8,-12,7,.15,25);
 for(const side of [-1,1]){
  block(side*3.48,.9,-12,.14,5.6,25);
  for(let i=0;i<8;i++){
   const z=-2-i*2.7;
   block(side*2.85,.88,z,.28,5.4,.36);
   block(side*2.85,-1.61,z,.62,.44,.74);
   block(side*2.85,3.4,z,.75,.32,.82);
   block(side*3.18,.55,z-1.1,.10,1.9,1.30,light);
  }
  block(side*2.7,3.35,-12,.035,.035,24,light);
 }
 for(let i=0;i<12;i++)block(0,-1.81,-i*2.1,6.65,.018,.025,light);
 for(let i=0;i<8;i++)block(0,3.34,-2-i*2.7,6,.22,.35);
 block(0,.8,-24,7,5.6,.16);
 return group;
}
export function mountMuseumJourney(canvas){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setClearColor(0,0);
  const scene=new Scene(), camera=new PerspectiveCamera(38,1,.05,80);
  const architecture=museumScene();
  scene.add(architecture.object);
  const corridor=gallery();scene.add(corridor);
  const statue=new Group();
  const cloud=sculpture();statue.add(cloud);
  const baseGeometry=new BoxGeometry(1.05,.17,.85);
  const baseEdges=new EdgesGeometry(baseGeometry);baseGeometry.dispose();
  const base=new LineSegments(baseEdges,new LineBasicMaterial({color:0x89b2c7,transparent:true,opacity:.65}));
  base.position.y=-1.52;statue.add(base);scene.add(statue);
  statue.visible=false;
  let progress=0, visible=true;
  const smooth=(a,b,t)=>MathUtils.smoothstep(t,a,b);
  function draw(){
    if(!visible)return;
    const enter=smooth(.08,.20,progress), walk=smooth(.16,.39,progress), reveal=smooth(.36,.44,progress), side=smooth(.54,.60,progress), finish=smooth(.66,.73,progress);
    architecture.object.visible=progress<.23;
    const architectureFade=1-smooth(.16,.23,progress);
    architecture.object.traverse(node=>{if(node.material){const ms=Array.isArray(node.material)?node.material:[node.material];ms.forEach(m=>{if(m.userData.journeyOpacity===undefined)m.userData.journeyOpacity=m.opacity;m.transparent=true;m.opacity=m.userData.journeyOpacity*architectureFade;});}});
    architecture.object.rotation.set(.16*(1-enter),-.52*(1-enter),.015*(1-enter));
    architecture.object.position.set(0,0,1.5);
    corridor.visible=progress>.13;
    statue.visible=progress>.34;
    statue.position.set(1.05*(1-side)-.85*side,-.26,-21.6);
    statue.rotation.y=-.30+smooth(.39,.55,progress)*.60;
    cloud.material.opacity=reveal*(1-.96*finish);
    base.material.opacity=reveal*.65*(1-finish);
    const cameraZ=12-10*enter-18.0*walk+1.6*side;
    camera.position.set(0,.55,cameraZ);
    camera.lookAt(new Vector3(0,.55-.35*smooth(.35,.44,progress),cameraZ-10));
    renderer.render(scene,camera);
  }
  function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw();}
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)draw();});io.observe(canvas);
  resize();
  return {update(value){progress=value;draw();},dispose(){ro.disconnect();io.disconnect();const materials=new Set(), geometries=new Set();scene.traverse(node=>{if(node.geometry)geometries.add(node.geometry);if(node.material)materials.add(node.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();}};
}
