import { EdgesGeometry, LineSegments, LineBasicMaterial, Scene, PerspectiveCamera, WebGLRenderer, Group, BoxGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, InstancedMesh, Object3D, Color, Vector3, FogExp2, AmbientLight, DirectionalLight, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, MathUtils, PlaneGeometry, CanvasTexture, DoubleSide } from "three";
import { libraryScene } from "./portfolioDepthScene";

export function mountLibraryJourney(canvas){
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"low-power"});
 renderer.setClearColor(0x080c14);
 const scene=new Scene(),camera=new PerspectiveCamera(45,1,.05,180);
 scene.fog=new FogExp2(0x080c14,.021);
 const entrance=libraryScene();scene.add(entrance.object);
 const hall=new Group();scene.add(hall);
 const cube=new BoxGeometry(1,1,1),dummy=new Object3D();
 const frames=[],books=[],lights=[];
 const frameMat=new MeshBasicMaterial({color:0x142029});
 const edgeGeometry=new EdgesGeometry(cube);
 const edgeMat=new LineBasicMaterial({color:0x7197aa,transparent:true,opacity:.48});
 const bookMat=new MeshBasicMaterial({color:0x182530});
 const lightMat=new MeshBasicMaterial({color:0x91cfff});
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
 for(const z of [1,-.8,-3.6]){for(const side of [-1,1]){frames.push(add(side*3.1,.95,z,.7,5.5,.7));lights.push(add(side*2.7,.95,z,.025,5.2,.035));}frames.push(add(0,3.8,z,6.8,.46,.7));lights.push(add(0,3.54,z,5.5,.025,.04));}
 batch(frames,frameMat);batch(books,bookMat);batch(lights,lightMat);
 // Merge architectural outlines into two draw calls, matching the original hero.
 function outlines(items,color,opacity){
  const vertices=[],p=edgeGeometry.getAttribute("position");
  for(const v of items)for(let i=0;i<p.count;i++)vertices.push(v.x+p.getX(i)*v.w,v.y+p.getY(i)*v.h,v.z+p.getZ(i)*v.d);
  const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(vertices,3));
  hall.add(new LineSegments(g,new LineBasicMaterial({color,transparent:true,opacity})));
 }
 outlines(frames,0x7197aa,.52);outlines(books,0x62899e,.33);
 const room=new Group();room.position.z=-124;scene.add(room);
 function block(x,y,z,w,h,d,mat=frameMat){const m=new Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);room.add(m);const outline=new LineSegments(edgeGeometry,edgeMat);outline.position.copy(m.position);outline.scale.copy(m.scale);room.add(outline);}
 block(0,-1.85,0,12,.15,12);block(0,4.8,0,12,.15,12);block(0,1.4,-5.5,12,6.6,.2);
 for(const side of [-1,1])block(side*5.9,1.4,0,.2,6.6,12);
 block(0,-1.35,0,3.2,.9,1.8);
 const volume=new Group();volume.position.set(0,.1,0);room.add(volume);
 const paper=new MeshStandardMaterial({color:0xd9cbb1,roughness:.8});
 const cover=new MeshStandardMaterial({color:0x293d54,roughness:.65});
 function pageTexture(side){const c=document.createElement("canvas");c.width=768;c.height=1024;const ctx=c.getContext("2d");ctx.fillStyle="#d9cbb1";ctx.fillRect(0,0,768,1024);ctx.strokeStyle="#8d7b61";ctx.strokeRect(45,45,678,934);ctx.fillStyle="#554737";ctx.textAlign="center";ctx.font="27px Georgia";ctx.fillText(side===-1?"KAIROS ARCHIVE":"KAIROS LIBRARY",384,125);ctx.font="48px Georgia";ctx.fillText(side===-1?"MEMORIA":"CONOSCENZA",384,235);for(let i=0;i<23;i++){ctx.fillStyle="#84735e";ctx.fillRect(108,340+i*22,520-(i%5)*24,2);}return new CanvasTexture(c);}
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
  const c=document.createElement("canvas");c.width=1024;c.height=1440;
  const ctx=c.getContext("2d"),chapter=chapters[i];
  const bg=ctx.createLinearGradient(0,0,1024,0);bg.addColorStop(0,left?"#182331":"#101923");bg.addColorStop(1,left?"#101923":"#182331");ctx.fillStyle=bg;ctx.fillRect(0,0,1024,1440);
  ctx.strokeStyle="#53798e";ctx.lineWidth=2;ctx.strokeRect(35,35,954,1370);
  ctx.fillStyle="#89d9ee";ctx.font="27px monospace";ctx.fillText("OXO / KAIROS  •  0"+(i+1),75,102);
  ctx.fillStyle="#e2edf5";ctx.font="bold 54px sans-serif";ctx.fillText(left?chapter.title:"SCHEDA DIGITALE",75,205);
  ctx.fillStyle="#91afc8";ctx.font="30px sans-serif";ctx.fillText(left?chapter.sub:"DATI DIMOSTRATIVI",75,260);
  const rows=left?chapter.rows.slice(0,3):chapter.rows.slice(3);
  rows.forEach(([label,value],j)=>{const y=365+j*275;ctx.strokeStyle="#527286";ctx.strokeRect(75,y,874,225);ctx.fillStyle="#89d9ee";ctx.font="30px monospace";ctx.fillText(label,105,y+60);ctx.fillStyle="#edf4f9";ctx.font="40px sans-serif";ctx.fillText(value,105,y+138,810);});
  ctx.fillStyle="#91afc8";ctx.font="24px monospace";ctx.fillText("KAIROS ARCHIVE / DEMO",75,1350);
  const t=new CanvasTexture(c);t.colorSpace="srgb";return t;
 }
 const featured=[];
 for(let i=0;i<3;i++){
  const group=new Group();scene.add(group);
  const bindingMat=new MeshBasicMaterial({color:[0x223447,0x2d293c,0x203a3b][i]});
  const body=new Mesh(cube,paper);body.scale.set(.84,1.18,.15);body.position.x=.42;group.add(body);
  const back=new Mesh(cube,bindingMat);back.scale.set(.9,1.24,.045);back.position.set(.42,0,-.10);group.add(back);
  const spine=new Mesh(cube,bindingMat);spine.scale.set(.065,1.24,.21);group.add(spine);
  const hinge=new Group();hinge.position.z=.09;group.add(hinge);
  const front=new Mesh(cube,bindingMat);front.position.x=.42;front.scale.set(.9,1.24,.045);hinge.add(front);
  const trim=new Mesh(cube,lightMat);trim.scale.set(.68,.012,.008);trim.position.set(.42,.43,.027);front.add(trim);
  // A printed title page appears under the opening cover.
  const face=new Mesh(new PlaneGeometry(.80,1.12),new MeshStandardMaterial({map:chapterTexture(i,false),side:DoubleSide}));
  face.position.set(.42,0,.079);group.add(face);
  const inner=new Mesh(new PlaneGeometry(.80,1.12),new MeshBasicMaterial({map:chapterTexture(i,true),side:DoubleSide}));inner.position.set(.42,0,-.025);inner.rotation.y=Math.PI;hinge.add(inner);
  face.material=new MeshBasicMaterial({map:face.material.map,side:DoubleSide});
  for(const mesh of [body,back,spine,front]){const outline=new LineSegments(edgeGeometry,edgeMat);outline.scale.copy(mesh.scale);outline.position.copy(mesh.position);mesh.parent.add(outline);}
  featured.push({group,hinge});
 }
 const positions=[];for(let i=0;i<18000;i++){const side=rand()<.5?-1:1;positions.push(side*(.03+rand()*1.72),-1.18+rand()*2.36,.18+rand()*.05);}
 const cloudGeometry=new BufferGeometry();cloudGeometry.setAttribute("position",new Float32BufferAttribute(positions,3));
 const cloud=new Points(cloudGeometry,new PointsMaterial({color:0x9bdcff,size:.012,transparent:true,opacity:0,depthWrite:false}));volume.add(cloud);
 scene.add(new AmbientLight(0xb9cce7,1.65));const key=new DirectionalLight(0xffe6c1,2.2);key.position.set(-3,6,5);scene.add(key);
 let progress=0,visible=true;
 const smooth=(a,b,t)=>MathUtils.smoothstep(t,a,b);
 function draw(){if(!visible)return;const enter=smooth(.035,.23,progress),walk=MathUtils.clamp((progress-.23)/.67,0,1),arrival=smooth(.89,1,progress);
 entrance.object.visible=progress<.24;entrance.object.rotation.set(.23*(1-enter),-.43*(1-enter),0);entrance.object.position.z=1.5;
 const fade=1-smooth(.16,.24,progress);entrance.object.traverse(n=>{if(n.material){const list=Array.isArray(n.material)?n.material:[n.material];list.forEach(m=>{if(m.userData.originalOpacity===undefined)m.userData.originalOpacity=m.opacity;m.transparent=true;m.opacity=m.userData.originalOpacity*fade;});}});
 hall.visible=progress>.065;room.visible=progress>.65;volume.visible=progress>.86;
 volume.rotation.y=-.22+arrival*.36;cloud.material.opacity=arrival*.7;cloud.position.z=.12+arrival*.08;
 const portrait=camera.aspect<.85,z=12-10*enter-118*walk-(portrait?3:4)*arrival;
 camera.position.set(Math.sin(walk*Math.PI*5)*.09*Math.sin(walk*Math.PI),.48-.24*arrival,z);
 camera.lookAt(new Vector3(0,.42-.32*arrival,z-10));
 featured.forEach(({group,hinge},i)=>{
  const start=[.245,.425,.605][i], end=[.475,.655,.835][i], side=i===1?-1:1;
  const pull=smooth(start,start+.052,progress),open=smooth(start+.035,start+.085,progress),release=smooth(end-.055,end,progress);
  group.visible=progress>start&&progress<end;
  const x=side*3.05*(1-pull)+(portrait?0:.65)*pull+side*2.9*release;
  group.position.set(x,(portrait?.48:.45)+.25*(1-pull)+.35*release,z-(portrait?3.5:3.1)-1.6*(1-pull)-2*release);
  group.rotation.set(-.08,side*Math.PI*.48*(1-pull)+.12*pull+side*.8*release,side*.12*(1-pull));
  group.scale.setScalar((portrait?1.02:1.65)*(1-.55*release));
  hinge.rotation.y=-Math.PI*.98*open*(1-release);
 });
 renderer.render(scene,camera);}
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,w<768?1.15:1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.85?62:46;camera.updateProjectionMatrix();draw();}
 const ro=new ResizeObserver(resize);ro.observe(canvas);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)draw();});io.observe(canvas);resize();
 return {update(v){progress=v;draw();},dispose(){ro.disconnect();io.disconnect();const gs=new Set(),ms=new Set();scene.traverse(n=>{if(n.geometry)gs.add(n.geometry);if(n.material)(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>ms.add(m));});gs.forEach(g=>g.dispose());ms.forEach(m=>{m.map?.dispose();m.dispose();});renderer.dispose();}};
}
