import { EdgesGeometry, LineSegments, LineBasicMaterial, Scene, PerspectiveCamera, WebGLRenderer, Group, BoxGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, InstancedMesh, Object3D, Color, Vector3, FogExp2, AmbientLight, DirectionalLight, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, MathUtils, PlaneGeometry, CanvasTexture, DoubleSide } from "three";

import { libraryScene } from "./portfolioDepthScene";

const INK = 0x070d16;
const ELECTRIC_BLUE = 0x149cea;
const CYAN = 0x54dcff;
const PAGE_INK = "#eaf7ff";
const PAGE_ACCENT = "#70dfff";

export function mountLibraryJourney(canvas){
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"low-power"});
 renderer.setClearColor(INK);
 const scene=new Scene(),camera=new PerspectiveCamera(45,1,.05,180);
 scene.fog=new FogExp2(INK,.025);
 const hall=new Group();scene.add(hall);
 const entryLeft=libraryScene().object,entryRight=libraryScene().object;
 scene.add(entryLeft,entryRight);
 const entryMaterials=new Set();for(const obj of [entryLeft,entryRight])obj.traverse(n=>{if(n.material)(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{entryMaterials.add(m);m.userData.entryOpacity=m.opacity;});});
 const cube=new BoxGeometry(1,1,1),dummy=new Object3D();
 const frames=[],books=[],lights=[];
 const frameMat=new MeshBasicMaterial({color:0x142029});
 const edgeGeometry=new EdgesGeometry(cube);
 const edgeMat=new LineBasicMaterial({color:0x7197aa,transparent:true,opacity:.48});
 const bookMat=new MeshBasicMaterial({color:0x182530});
 const lightMat=new MeshBasicMaterial({color:ELECTRIC_BLUE});
 function add(x,y,z,w,h,d,color){return {x,y,z,w,h,d,color};}
 const palette=[0xffffff,0xc0d2df,0x91b3c8,0xa7c4ce,0xd0dae0,0xadc2d7];
 let seed=8;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let side of [-1,1]){
  frames.push(add(side*4,1,-59,.2,6,120));
  lights.push(add(side*2.7,3.8,-59,.04,.04,120));
  for(let i=0;i<36;i++){
   const z=-2-i*3.25;
   frames.push(add(side*3.15,1,z,.8,5.4,.15));
   for(let level=0;level<5;level++){
    const y=-1.55+level*.94;
    frames.push(add(side*3.15,y,z-1.6,.88,.10,3.1));
    let offset=0;
    while(offset<2.8){const w=.12+rand()*.16,h=.48+rand()*.29;books.push(add(side*3.02,y+.05+h/2,z-.18-offset,.52,h,w,palette[Math.floor(rand()*palette.length)]));offset+=w+.035;}
   }
   lights.push(add(side*2.67,3.7,z-1.5,.04,.04,2.7));
  }
 }
 frames.push(add(0,-1.85,-59,8,.15,120),add(0,4.2,-59,8,.15,120));
 for(let i=0;i<61;i++)lights.push(add(0,-1.76,-i*1.95,5.4,.012,.018));
 function batch(data,material){const mesh=new InstancedMesh(cube,material,data.length);data.forEach((v,i)=>{dummy.position.set(v.x,v.y,v.z);dummy.scale.set(v.w,v.h,v.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(v.color!==undefined)mesh.setColorAt(i,new Color(v.color));});mesh.computeBoundingSphere();hall.add(mesh);}
 // A genuine open entrance, with a central aisle free of geometry.
 for(const z of [2,-2,-6]){
  for(const side of [-1,1]){
   frames.push(add(side*3.1,.95,z,.7,5.5,.7));
   lights.push(add(side*2.7,.95,z,.018,5.2,.025));
  }
  frames.push(add(0,3.8,z,6.8,.46,.7));
 }
 // Open arch profiles; merged line geometry keeps the mobile renderer light.
 const archVertices=[];
 for(const z of [2,-2,-6,-12,-25,-38,-51,-64,-77,-90,-103]){
  for(const radius of [2.62,2.85])for(let j=0;j<48;j++){
   const a=Math.PI*j/48,b=Math.PI*(j+1)/48;
   archVertices.push(Math.cos(a)*radius,1.1+Math.sin(a)*radius,z,Math.cos(b)*radius,1.1+Math.sin(b)*radius,z);
  }
  for(const side of [-1,1])archVertices.push(side*2.62,-1.76,z,side*2.62,1.1,z);
 }
 const arches=new BufferGeometry();arches.setAttribute("position",new Float32BufferAttribute(archVertices,3));hall.add(new LineSegments(arches,new LineBasicMaterial({color:0x64b4d4,transparent:true,opacity:.65})));
 batch(frames,frameMat);batch(books,bookMat);batch(lights,lightMat);
 // Merge architectural outlines into two draw calls, matching the original hero.
 function outlines(items,color,opacity){
  const vertices=[],p=edgeGeometry.getAttribute("position");
  for(const v of items)for(let i=0;i<p.count;i++)vertices.push(v.x+p.getX(i)*v.w,v.y+p.getY(i)*v.h,v.z+p.getZ(i)*v.d);
  const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(vertices,3));
  hall.add(new LineSegments(g,new LineBasicMaterial({color,transparent:true,opacity})));
 }
 outlines(frames,0x71a4bd,.56);outlines(books,0x52859d,.36);

 const guideMat=new MeshBasicMaterial({color:CYAN,transparent:true,opacity:.65,depthWrite:false});
 const guides=[];
 for(const side of [-1,1]){
  const guide=new Mesh(cube,guideMat);
  guide.scale.set(.026,.017,3.8);
  guide.position.set(side*2.35,-1.75,0);
  hall.add(guide);
  guides.push(guide);
 }
 const room=new Group();room.position.z=-124;scene.add(room);
 function block(x,y,z,w,h,d,mat=frameMat){const m=new Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);room.add(m);const outline=new LineSegments(edgeGeometry,edgeMat);outline.position.copy(m.position);outline.scale.copy(m.scale);room.add(outline);}
 block(0,-1.85,0,12,.15,12);block(0,4.8,0,12,.15,12);block(0,1.4,-5.5,12,6.6,.2);
 for(const side of [-1,1])block(side*5.9,1.4,0,.2,6.6,12);
 block(0,-1.35,0,3.2,.9,1.8);
 const volume=new Group();volume.position.set(0,.1,0);room.add(volume);
 const paper=new MeshStandardMaterial({color:0x58728a,roughness:.83});
 const cover=new MeshStandardMaterial({color:0x122840,roughness:.65});
 function pageTexture(side){
  const c=document.createElement("canvas");c.width=768;c.height=1024;
  const ctx=c.getContext("2d");
  const background=ctx.createLinearGradient(0,0,768,0);
  background.addColorStop(0,"#081525");
  background.addColorStop(.55,"#122a40");
  background.addColorStop(1,"#081624");
  ctx.fillStyle=background;ctx.fillRect(0,0,768,1024);
  ctx.strokeStyle="#4297b66b";ctx.strokeRect(45,45,678,934);
  ctx.font="25px monospace";ctx.textAlign="center";
  ctx.fillStyle=PAGE_ACCENT;
  ctx.fillText(side===-1?"KAIROS ARCHIVE":"KAIROS LIBRARY",384,125);
  ctx.fillStyle=PAGE_INK;ctx.font="48px Georgia";
  ctx.fillText(side===-1?"MEMORIA":"CONOSCENZA",384,235);
  ctx.fillStyle="#629db361";
  for(let i=0;i<23;i++)ctx.fillRect(108,340+i*22,520-(i%5)*24,2);
  const texture=new CanvasTexture(c);texture.colorSpace="srgb";return texture;
 }
 for(const side of [-1,1]){
  const leaf=new Group();leaf.rotation.y=side*.16;leaf.position.x=side*.87;volume.add(leaf);
  const binding=new Mesh(cube,cover);binding.scale.set(1.84,2.52,.13);binding.position.z=-.12;leaf.add(binding);
  const stack=new Mesh(cube,paper);stack.scale.set(1.72,2.4,.17);leaf.add(stack);
  const face=new Mesh(new PlaneGeometry(1.68,2.36),new MeshStandardMaterial({map:pageTexture(side),side:DoubleSide}));face.position.z=.09;leaf.add(face);
 }
 // Each chapter has its own articulated physical book. Camera-relative
 // placement keeps the object legible while the corridor keeps moving.
 const chapters=[
  {title:"CATALOGO",sub:"MARC 21 / SBN",rows:[["100","Manzoni, Alessandro"],["245","I promessi sposi"],["264","Milano, 1840"],["300","Descrizione fisica"],["RISCONTRO","SBN / Z39.50"],["STATO","Da revisionare"]]},
  {title:"INVENTARIO",sub:"GESTIONE DELLE RACCOLTE",rows:[["01","Numero di ingresso"],["02","Sala / scaffale"],["03","Collocazione"],["04","Localizzazione SBN"],["05","Consistenza"],["06","Esportazioni"]]},
  {title:"CIRCOLAZIONE",sub:"KAIROS LIBRARY",rows:[["01","Prestiti registrati"],["02","Calendario restituzioni"],["03","Disponibilità"],["04","Ricerca nel catalogo"],["05","Prenotazioni"],["06","Prestiti personali"]]}
 ];
 function chapterTexture(i,left){
  const c=document.createElement("canvas");c.width=1280;c.height=1760;
  const ctx=c.getContext("2d"),chapter=chapters[i];
  const grad=ctx.createLinearGradient(0,0,1280,0);
  grad.addColorStop(0,left?"#11263b":"#07101c");
  grad.addColorStop(.18,"#132a40");
  grad.addColorStop(.79,"#0d2135");
  grad.addColorStop(1,left?"#07101c":"#10253b");
  ctx.fillStyle=grad;ctx.fillRect(0,0,1280,1760);
  for(let n=0;n<9000;n++){ctx.fillStyle=n%2?"#02132320":"#d0edff10";ctx.fillRect(rand()*1280,rand()*1760,1+rand()*2,1+rand()*3);}
  ctx.fillStyle=PAGE_ACCENT;ctx.font="27px monospace";ctx.fillText("OXO STUDIO   /   KAIROS ARCHIVE",100,120);
  const rule=ctx.createLinearGradient(100,0,1180,0);
  rule.addColorStop(0,PAGE_ACCENT);rule.addColorStop(1,"#65ccec20");
  ctx.fillStyle=rule;ctx.fillRect(100,154,1080,3);
  ctx.strokeStyle="#4cb7e83b";ctx.strokeRect(59,76,1162,1608);
  ctx.fillStyle=PAGE_INK;ctx.font="italic 76px Georgia";ctx.fillText(left?["Catalogo","Inventario","Circolazione"][i]:"Il patrimonio",100,355);
  ctx.font="32px Georgia";ctx.fillStyle="#a5c3da";ctx.fillText(left?chapter.sub:"Descrizione e accesso",105,415);
  if(left&&i===0){ctx.font="italic 94px Georgia";ctx.fillStyle=PAGE_INK;ctx.fillText("I promessi sposi",100,605,1070);ctx.font="42px Georgia";ctx.fillText("Alessandro Manzoni",105,680);ctx.font="32px Georgia";ctx.fillText("Milano, 1840",105,748);}
  else if(left){ctx.font="italic 52px Georgia";ctx.fillStyle=PAGE_INK;ctx.fillText(i===1?"Ogni volume, al suo posto.":"Un libro, molti lettori.",100,600,1080);}
  const rows=left?chapter.rows.slice(0,3):chapter.rows;
  const base=left?905:540,step=left?182:168;
  rows.forEach(([label,value],j)=>{const y=base+j*step;ctx.fillStyle=PAGE_ACCENT;ctx.font="25px monospace";ctx.fillText(label,105,y);ctx.fillStyle=PAGE_INK;ctx.font="40px Georgia";ctx.fillText(value,105,y+58,1060);ctx.strokeStyle="#578eae74";ctx.beginPath();ctx.moveTo(105,y+91);ctx.lineTo(1175,y+91);ctx.stroke();});
  ctx.fillStyle="#9fbed5";ctx.font="25px monospace";ctx.fillText("ESEMPIO DIMOSTRATIVO",100,1660);ctx.textAlign="right";ctx.fillText("0"+(i*2+(left?1:2)),1180,1660);
  const t=new CanvasTexture(c);t.colorSpace="srgb";return t;
 }
 function curvedPage(width,height,sign){
  const g=new PlaneGeometry(width,height,32,12),p=g.getAttribute("position");
  for(let j=0;j<p.count;j++){const x=p.getX(j)/width+.5; p.setZ(j,.055*Math.sin(x*Math.PI)+.016*Math.pow(sign>0?1-x:x,4));}
  g.computeVertexNormals();return g;
 }
 const featured=[];
 for(let i=0;i<3;i++){
  const group=new Group();scene.add(group);
  const bindingMat=new MeshBasicMaterial({color:[0x102946,0x14283e,0x113440][i]});
  const bindingEdge=new LineBasicMaterial({color:CYAN,transparent:true,opacity:.4});
  const coverLight=new MeshBasicMaterial({color:CYAN,transparent:true,opacity:.6,depthWrite:false});
  const body=new Mesh(cube,paper);body.scale.set(.84,1.18,.15);body.position.x=.42;group.add(body);
  const back=new Mesh(cube,bindingMat);back.scale.set(.9,1.24,.045);back.position.set(.42,0,-.10);group.add(back);
  const spine=new Mesh(cube,bindingMat);spine.scale.set(.065,1.24,.21);group.add(spine);
  const hinge=new Group();hinge.position.z=.09;group.add(hinge);
  const front=new Mesh(cube,bindingMat);front.position.x=.42;front.scale.set(.9,1.24,.045);hinge.add(front);
  const trim=new Mesh(cube,coverLight);
  trim.scale.set(.68,.008,.004);trim.position.set(.42,.43,.024);hinge.add(trim);
  // A printed title page appears under the opening cover.
  const face=new Mesh(curvedPage(.80,1.12,1),new MeshStandardMaterial({map:chapterTexture(i,false),side:DoubleSide,roughness:.92,emissive:0x0b2132,emissiveIntensity:.3}));
  face.position.set(.42,0,.081);group.add(face);
  const inner=new Mesh(curvedPage(.80,1.12,-1),new MeshStandardMaterial({map:chapterTexture(i,true),side:DoubleSide,roughness:.92,emissive:0x0b2132,emissiveIntensity:.3}));inner.position.set(.42,0,-.029);inner.rotation.y=Math.PI;hinge.add(inner);
  // Fine page edges along the fore-edge and head of the bound volume.
  const pageLines=[];for(let n=0;n<24;n++){const z=-.07+n*.006;pageLines.push(.842,-.58,z,.842,.58,z,.02,.59,z,.84,.59,z);}
  const pg=new BufferGeometry();pg.setAttribute("position",new Float32BufferAttribute(pageLines,3));group.add(new LineSegments(pg,new LineBasicMaterial({color:0x89c5dd,transparent:true,opacity:.58})));
  for(const mesh of [body,back,spine,front]){const outline=new LineSegments(edgeGeometry,bindingEdge);outline.scale.copy(mesh.scale);outline.position.copy(mesh.position);mesh.parent.add(outline);}
  featured.push({group,hinge,bindingEdge,coverLight});
 }
 const positions=[];for(let i=0;i<18000;i++){const side=rand()<.5?-1:1;positions.push(side*(.03+rand()*1.72),-1.18+rand()*2.36,.18+rand()*.05);}
 const cloudGeometry=new BufferGeometry();cloudGeometry.setAttribute("position",new Float32BufferAttribute(positions,3));
 const cloud=new Points(cloudGeometry,new PointsMaterial({color:0x9bdcff,size:.012,transparent:true,opacity:0,depthWrite:false}));volume.add(cloud);
 scene.add(new AmbientLight(0xb9d8f5,1.65));const key=new DirectionalLight(0xccefff,2.2);key.position.set(-3,6,5);scene.add(key);
 let progress=0,visible=true;
 const smooth=(a,b,t)=>MathUtils.smoothstep(t,a,b);
 function draw(){if(!visible)return;const enter=smooth(.07,.23,progress),walk=MathUtils.clamp((progress-.23)/.67,0,1),arrival=smooth(.89,1,progress);
 const split=smooth(.065,.17,progress), align=smooth(.09,.205,progress), dissolve=smooth(.19,.23,progress);
 for(const [side,obj] of [[-1,entryLeft],[1,entryRight]]){
  obj.visible=progress<.23&&(side===1||progress>.065);
  obj.position.set(side*3.35*split,-.33,1.3-2.8*align);
  obj.rotation.set(.23*(1-align),-.43*(1-align)+side*Math.PI*.5*align,0);
  obj.scale.setScalar(1-.17*align);
 }
 for(const m of entryMaterials){m.transparent=true;m.opacity=m.userData.entryOpacity*(1-dissolve);}
 hall.visible=progress>=.19;room.visible=progress>.65;volume.visible=progress>.86;
 volume.rotation.y=-.22+arrival*.36;cloud.material.opacity=arrival*.7;cloud.position.z=.12+arrival*.08;
 const portrait=camera.aspect<.85,z=9-7*smooth(.17,.23,progress)-118*walk-(portrait?3:4)*arrival;
 camera.position.set(Math.sin(walk*Math.PI*5)*.09*Math.sin(walk*Math.PI),.48-.24*arrival,z);
 camera.lookAt(new Vector3(0,.42-.32*arrival,z-10));
 const focusX=portrait?0:Math.min(.65,Math.max(0,camera.aspect-1)*.52);
 const bookScale=portrait?1.02:Math.max(1.02,Math.min(1.65,camera.aspect*1.03));
 const guideReveal=smooth(.19,.28,progress)*(1-smooth(.83,.9,progress));
 guideMat.opacity=.65*guideReveal;
 for(const guide of guides){
  guide.visible=guideReveal>0;
  guide.position.z=z-5.8-2.2*walk;
 }
 featured.forEach(({group,hinge,bindingEdge,coverLight},i)=>{
  const start=[.245,.425,.605][i], end=[.475,.655,.835][i], side=i===1?-1:1;
  const pull=smooth(start,start+.052,progress),open=smooth(start+.035,start+.085,progress),release=smooth(end-.055,end,progress);
  group.visible=progress>start&&progress<end;
  const x=side*3.05*(1-pull)+focusX*pull+side*2.9*release;
  group.position.set(x,(portrait?.48:.45)+.25*(1-pull)+.35*release,z-(portrait?3.5:3.1)-1.6*(1-pull)-2*release);
  group.rotation.set(-.16+.10*open,side*Math.PI*.48*(1-pull)+.04*pull+side*.8*release,side*.12*(1-pull));
  group.scale.setScalar(bookScale*(1-.55*release));
  hinge.rotation.y=-Math.PI*.96*open*(1-release);
  const activation=Math.sin(open*Math.PI)*(1-release);
  bindingEdge.opacity=.44+.44*activation;
  coverLight.opacity=.52+.44*activation;
 });
 renderer.render(scene,camera);}
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,w<768?1.15:1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.85?62:46;camera.updateProjectionMatrix();draw();}
 const ro=new ResizeObserver(resize);ro.observe(canvas);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)draw();});io.observe(canvas);resize();
 return {update(v){progress=v;draw();},dispose(){ro.disconnect();io.disconnect();const gs=new Set(),ms=new Set();scene.traverse(n=>{if(n.geometry)gs.add(n.geometry);if(n.material)(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>ms.add(m));});gs.forEach(g=>g.dispose());ms.forEach(m=>{m.map?.dispose();m.dispose();});renderer.dispose();}};
}
