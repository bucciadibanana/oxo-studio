import { Scene, PerspectiveCamera, WebGLRenderer, Group, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, Color, Vector3, MathUtils, BoxGeometry, EdgesGeometry, LineSegments, LineBasicMaterial } from "three";
import { museumScene } from "./portfolioDepthScene";

function sculpture() {
  const positions=[], colors=[];
  let seed=381;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const shade=new Color();
  function ellipsoid(cx,cy,cz,rx,ry,rz,count,angle=0,detail=0){
    for(let i=0;i<count;i++){
      const v=random()*2-1, a=random()*Math.PI*2, r=Math.sqrt(1-v*v);
      let x=rx*r*Math.cos(a),y=ry*v,z=rz*r*Math.sin(a);
      const noise=1+detail*Math.sin(a*19)*Math.cos(v*24);
      x*=noise;z*=noise;
      const xx=x*Math.cos(angle)-y*Math.sin(angle), yy=x*Math.sin(angle)+y*Math.cos(angle);
      positions.push(cx+xx,cy+yy,cz+z);
      shade.setHSL(.52+random()*.055,.28+random()*.35,.43+random()*.46);
      colors.push(shade.r,shade.g,shade.b);
    }
  }
  // Procedural classical standing figure; no claim of a measured heritage scan.
  ellipsoid(0,1.04,0,.24,.31,.23,2500,0,.035);
  ellipsoid(0,1.08,.20,.062,.10,.085,350);
  ellipsoid(-.235,1.03,0,.042,.08,.048,160);
  ellipsoid(.235,1.03,0,.042,.08,.048,160);
  ellipsoid(0,.70,0,.13,.20,.14,700);
  ellipsoid(0,.26,0,.43,.48,.22,3500,0,.055);
  ellipsoid(0,-.20,0,.29,.29,.19,1300);
  ellipsoid(-.43,.30,0,.125,.32,.13,1100,-.25);
  ellipsoid(.43,.30,0,.125,.32,.13,1100,.25);
  ellipsoid(-.55,-.08,.04,.09,.26,.095,800,-.16);
  ellipsoid(.55,-.08,.04,.09,.26,.095,800,.16);
  ellipsoid(-.59,-.34,.04,.075,.12,.08,350);
  ellipsoid(.59,-.34,.04,.075,.12,.08,350);
  ellipsoid(0,-.57,0,.37,.45,.24,2600,0,.09);
  ellipsoid(-.17,-.96,0,.15,.46,.15,1500,.045,.045);
  ellipsoid(.17,-.96,0,.15,.46,.15,1500,-.045,.045);
  ellipsoid(-.17,-1.37,.09,.13,.085,.23,500);
  ellipsoid(.17,-1.37,.09,.13,.085,.23,500);
  const geometry=new BufferGeometry();
  geometry.setAttribute("position",new Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new Float32BufferAttribute(colors,3));
  return new Points(geometry,new PointsMaterial({size:.022,vertexColors:true,transparent:true,opacity:1,depthWrite:false,sizeAttenuation:true}));
}
export function mountMuseumJourney(canvas){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setClearColor(0,0);
  const scene=new Scene(), camera=new PerspectiveCamera(38,1,.05,80);
  const architecture=museumScene();
  scene.add(architecture.object);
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
    const enter=smooth(0,.27,progress), reveal=smooth(.19,.36,progress), side=smooth(.43,.57,progress);
    architecture.object.visible=progress<.34;
    architecture.object.rotation.set(.16*(1-enter),-.52*(1-enter),.015*(1-enter));
    architecture.object.scale.setScalar(1+enter*.48);
    architecture.object.position.set(0,0,0);
    architecture.update(enter);
    statue.visible=progress>.18;
    statue.position.set(-1.35*side,-.08,-1.5+reveal*1.5);
    statue.rotation.y=-.42+progress*1.3;
    cloud.material.opacity=reveal*(1-.38*smooth(.62,.85,progress));
    base.material.opacity=reveal*.65;
    camera.position.set(0,.2*(1-enter),12-5.8*enter+1.1*side);
    camera.lookAt(new Vector3(0,.25*(1-enter),0));
    renderer.render(scene,camera);
  }
  function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw();}
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)draw();});io.observe(canvas);
  resize();
  return {update(value){progress=value;draw();},dispose(){ro.disconnect();io.disconnect();const materials=new Set(), geometries=new Set();scene.traverse(node=>{if(node.geometry)geometries.add(node.geometry);if(node.material)materials.add(node.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();}};
}
