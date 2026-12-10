import { EdgesGeometry, LineSegments, LineBasicMaterial, Scene, PerspectiveCamera, WebGLRenderer, Group, BoxGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, InstancedMesh, Object3D, Color, Vector3, FogExp2, AmbientLight, DirectionalLight, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, MathUtils, PlaneGeometry, CanvasTexture, DoubleSide } from "three";

import { libraryScene } from "./portfolioDepthScene";

export function mountLibraryJourney(canvas){
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"low-power"});
 renderer.setClearColor(0x080c14);
 const scene=new Scene(),camera=new PerspectiveCamera(45,1,.05,180);
 scene.fog=new FogExp2(0x080c14,.025);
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
 const arches=new BufferGeometry();arches.setAttribute("position",new Float32BufferAttribute(archVertices,3));hall.add(new LineSegments(arches,new LineBasicMaterial({color:0x7197aa,transparent:true,opacity:.65})));
 batch(frames,frameMat);batch(books,bookMat);batch(lights,lightMat);
 // Merge architectural outlines into two draw calls, matching the original hero.
 function outlines(items,color,opacity){
  const vertices=[],p=edgeGeometry.getAttribute("position");
  for(const v of items)for(let i=0;i<p.count;i++)vertices.push(v.x+p.getX(i)*v.w,v.y+p.getY(i)*v.h,v.z+p.getZ(i)*v.d);
  const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(vertices,3));
  hall.add(new LineSegments(g,new LineBasicMaterial({color,transparent:true,opacity})));
 }
 outlines(frames,0x7197aa,.52);outlines(books,0x62899e,.33);
 // The corridor opens into a monumental, inhabited reading hall.
 const room=new Group();room.position.z=-132;scene.add(room);
 const roomBoxes=[];
 function block(x,y,z,w,h,d,mat=frameMat){roomBoxes.push({x,y,z,w,h,d,mat});}
 block(0,-1.85,0,16,.15,26);
 block(0,7.2,0,16,.16,26);
 block(0,2.7,-13,16,9,.2);
 for(const side of [-1,1]){
  block(side*7.9,2.7,0,.2,9,26);
  for(let n=0;n<6;n++){
   const z=10-n*4.2;
   block(side*6.8,2.4,z,.45,8.5,.45);
   for(let level=0;level<9;level++){
    const y=-1.52+level*.90;
    block(side*7.1,y,z-1.8,1.1,.10,3.8);
    for(let k=0;k<11;k++){
     const h=.46+rand()*.28;
     block(side*7.05,y+.05+h/2,z-.2-k*.31,.7,h,.23,bookMat);
    }
   }
   // Long reading desks leave the central axis unobstructed.
   if(n<5){block(side*3.4,-.92,z-1.2,2.4,.12,2.8);
    for(const dx of [-.95,.95])for(const dz of [-1.1,1.1])block(side*3.4+dx,-1.38,z-1.2+dz,.10,.9,.10);
    for(const dz of [-.75,.75])block(side*3.4,-.80,z-1.2+dz,.6,.11,.44,bookMat);
    block(side*3.4,-.20,z-1.2,.045,1.35,.045);
    block(side*3.4,.46,z-1.2,.85,.045,.30,lightMat);}
  }
  block(side*5.65,2.5,0,.10,.10,25,lightMat);
 }
 const roomEdges=[],ep=edgeGeometry.getAttribute("position");
 for(const mat of [frameMat,bookMat,lightMat]){
  const data=roomBoxes.filter(v=>v.mat===mat),mesh=new InstancedMesh(cube,mat,data.length);
  data.forEach((v,i)=>{dummy.position.set(v.x,v.y,v.z);dummy.scale.set(v.w,v.h,v.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   for(let j=0;j<ep.count;j++)roomEdges.push(v.x+ep.getX(j)*v.w,v.y+ep.getY(j)*v.h,v.z+ep.getZ(j)*v.d);
  });mesh.computeBoundingSphere();room.add(mesh);
 }
 const roomEdgeGeometry=new BufferGeometry();roomEdgeGeometry.setAttribute("position",new Float32BufferAttribute(roomEdges,3));room.add(new LineSegments(roomEdgeGeometry,edgeMat));
 // Vaulted ceiling ribs and a luminous vanishing point behind the shelves.
 const ribs=[];
 for(let z=11;z>=-12;z-=3.8){
  for(const radius of [7,7.25])for(let n=0;n<56;n++){
   const a=Math.PI*n/56,b=Math.PI*(n+1)/56;
   ribs.push(Math.cos(a)*radius,.0+Math.sin(a)*radius,z,Math.cos(b)*radius,Math.sin(b)*radius,z);
  }
 }
 const ribGeometry=new BufferGeometry();ribGeometry.setAttribute("position",new Float32BufferAttribute(ribs,3));
 room.add(new LineSegments(ribGeometry,new LineBasicMaterial({color:0x7197aa,transparent:true,opacity:.55})));
 const rear=libraryScene().object;rear.position.set(0,.35,-11.8);rear.scale.setScalar(1.7);room.add(rear);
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
 hall.visible=progress>=.19;room.visible=progress>.65;
 const portrait=camera.aspect<.85,z=9-7*smooth(.17,.23,progress)-118*walk-13*arrival;
 const chapterFocus=[.245,.425,.605].reduce((v,start)=>Math.max(v,smooth(start,start+.05,progress)*(1-smooth(start+.14,start+.178,progress))),0);
 const lens=(portrait?62:46)-chapterFocus*(portrait?2:5);
 if(Math.abs(camera.fov-lens)>.01){camera.fov=lens;camera.updateProjectionMatrix();}
 camera.position.set(Math.sin(walk*Math.PI*5)*.09*Math.sin(walk*Math.PI)*(1-.8*chapterFocus),.48-.24*arrival,z);
 camera.lookAt(new Vector3(0,.42+1.9*arrival,z-10));
 const tone=new Color(0x080c14).lerp(new Color(0x101e29),arrival*.65);scene.fog.color.copy(tone);renderer.setClearColor(tone);
 renderer.render(scene,camera);}
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,w<768?1.4:1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.85?62:46;camera.updateProjectionMatrix();draw();}
 const ro=new ResizeObserver(resize);ro.observe(canvas);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)draw();});io.observe(canvas);resize();
 return {update(v){progress=v;draw();},dispose(){ro.disconnect();io.disconnect();const gs=new Set(),ms=new Set();scene.traverse(n=>{if(n.geometry)gs.add(n.geometry);if(n.material)(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>ms.add(m));});gs.forEach(g=>g.dispose());ms.forEach(m=>{m.map?.dispose();m.dispose();});renderer.dispose();}};
}
