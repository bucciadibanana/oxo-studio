import * as T from "three";
import { addCortexRelief, createMatteoObservatory } from "./matteoObservatory.js";
import { createAnatomicalBrain } from "./matteoAnatomicalBrain.js";
import { createNeuralTransfer } from "./matteoNeuralMatter.js";
import { createMatteoShaderTunnel, shaftCenter, SHAFT_LENGTH } from "./matteoShaderTunnel.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
const v=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=T.MathUtils.clamp;
const soft=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},lerp=T.MathUtils.lerp;

// Original MRI-derived asset; retain its geometry and verified dimensions.
async function loadMRI(){
 const res=await fetch("/models/nevit-brain.stl",{signal:AbortSignal.timeout(16000)});
 if(!res.ok)throw Error("MRI model unavailable");
 const bytes=await res.arrayBuffer();
 if(bytes.byteLength!==4121984)throw Error("MRI model length mismatch");
 let geo=new STLLoader().parse(bytes);
 geo.computeBoundingBox();
 const pos=geo.attributes.position,box=geo.boundingBox,center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
 const dims=[size.x,size.y,size.z],lo=box.min.toArray(),hi=box.max.toArray();
 let up=2,sign=1,best=Infinity;
 // Compare the narrow terminal sections to the central width.
 for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
   const other=[0,1,2].filter(x=>x!==axis),mins=[Infinity,Infinity],maxs=[-Infinity,-Infinity];let n=0;
   for(let i=0;i<pos.count;i+=3){const q=[pos.getX(i),pos.getY(i),pos.getZ(i)];const f=(q[axis]-lo[axis])/Math.max(1e-8,dims[axis]);if(side<0?f>.13:f<.87)continue;n++;other.forEach((k,j)=>{mins[j]=Math.min(mins[j],q[k]);maxs[j]=Math.max(maxs[j],q[k]);});}
   if(n<15)continue;
   const score=other.reduce((s,k,j)=>s*Math.max(.001,(maxs[j]-mins[j])/dims[k]),1);
   if(score<best){best=score;up=axis;sign=side===-1?1:-1;}
 }
 const remaining=[0,1,2].filter(x=>x!==up).sort((a,b)=>dims[b]-dims[a]);
 const y=new T.Vector3().setComponent(up,sign),z=new T.Vector3().setComponent(remaining[0],1),x=new T.Vector3().crossVectors(y,z);
 const matrix=new T.Matrix4().set(x.x,x.y,x.z,0,y.x,y.y,y.z,0,z.x,z.y,z.z,0,0,0,0,1);
 geo.translate(-center.x,-center.y,-center.z);geo.applyMatrix4(matrix);geo.scale(2.85/Math.max(...dims),2.85/Math.max(...dims),2.85/Math.max(...dims));geo.computeBoundingBox();
 const shifted=geo.boundingBox.getCenter(new T.Vector3());geo.translate(-shifted.x,-shifted.y,-shifted.z);
 geo.deleteAttribute("normal");const indexed=mergeVertices(geo,1e-4);geo.dispose();geo=indexed;geo.computeVertexNormals();
 geo.computeBoundingSphere();
 return geo;
}

export async function mountMatteoSecurityScene(canvas,{onReady,onUnavailable,onModel}={}){
 // Do not silently substitute a fabricated brain. The React fallback
 // remains available if the authentic anatomical asset cannot be loaded.
 const mri=await loadMRI();
 addCortexRelief(mri);onModel?.("mri");
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:"high-performance"});
 renderer.localClippingEnabled=true;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
 const scene=new T.Scene();scene.background=new T.Color("#0a121b");scene.fog=new T.FogExp2("#0a121b",.025);
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();const env=pmrem.fromScene(room,.06);
 scene.environment=env.texture;scene.environmentIntensity=.71;room.dispose();pmrem.dispose();
 const camera=new T.PerspectiveCamera(40,1,.075,160);
 let composer=null,bloom=null,renderPass=null,outputPass=null,postDisabled=false;
 const releasePost=()=>{bloom?.dispose();renderPass?.dispose?.();outputPass?.dispose?.();composer?.dispose();composer=null;bloom=null;renderPass=null;outputPass=null;};
 const postProcess=()=>{if(composer||postDisabled)return;try{composer=new EffectComposer(renderer);renderPass=new RenderPass(scene,camera);bloom=new UnrealBloomPass(new T.Vector2(1,1),.15,.42,1.02);outputPass=new OutputPass();composer.addPass(renderPass);composer.addPass(bloom);composer.addPass(outputPass);}catch(e){postDisabled=true;releasePost();}};
 const hemi=new T.HemisphereLight(0xd0d8dd,0x191f26,.45);scene.add(hemi);
 const key=new T.DirectionalLight(0xf4f0e8,2.6),rim=new T.DirectionalLight(0xb2c9dc,1.45),fill=new T.PointLight(0xd1dce4,5,16,2);
 const violet=new T.PointLight(0x98b5ce,8,12,2);violet.position.set(3.2,.25,-2.3);scene.add(violet);
 const under=new T.PointLight(0x91cfff,9,9,2);under.position.set(.1,-2.7,.3);scene.add(under);
 const aheadLight=new T.PointLight(0x9fcad9,0,22,2);
 scene.add(key,key.target,rim,rim.target,fill,aheadLight);
 const neural=createAnatomicalBrain(scene,mri,canvas.clientWidth<900);
 const observatory=createMatteoObservatory(scene);
 mri.computeBoundingBox();
 const anatomicalBottom=mri.boundingBox.min.y;
 const transfer=createNeuralTransfer(scene,neural.cloud);
 const frameRight=new T.Vector3(),frameUp=new T.Vector3(),truck=new T.Vector3();

 const world=new T.Group();scene.add(world);
 // Architectural data gallery, directly adapted from the museum and library scenes.
 const tubeGroup=new T.Group();world.add(tubeGroup);
 const tunnel=createMatteoShaderTunnel(tubeGroup);
 tubeGroup.visible=false;
 let p=0,intro=0,cursor={x:0,y:0},raf=0,visible=false,disposed=false,ready=false,lastFrame=0,time=0,contextLost=false;
 const bg=new T.Color(),entryBg=new T.Color("#080c14"),exitBg=new T.Color("#05090e"),target=v(0,0,0);
 let renderW=0,renderH=0,renderDpr=0;
 const schedule=()=>{if(!disposed&&!contextLost&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(draw);};
 function draw(now){
   raf=0;if(disposed||contextLost||!visible||document.hidden)return;
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h){schedule();return;}
   const compact=w<900,aspect=w/h,dpr=Math.min(window.devicePixelRatio||1,compact?1.05:1.45);
   if(lastFrame&&now-lastFrame<(compact?32:22)){schedule();return;}
   time+=lastFrame?Math.min(.06,(now-lastFrame)/1000):0;lastFrame=now;
   if(!compact&&!composer&&!postDisabled){postProcess();renderW=0;}
   if(w!==renderW||h!==renderH||dpr!==renderDpr){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);if(composer){composer.setPixelRatio(Math.min(dpr,1.15));composer.setSize(w,h);}renderW=w;renderH=h;renderDpr=dpr;}
   // 0–22%: isolated MRI brain, no chamber, floor, shield or interface.
   // 22–55%: reveal the shaft as the camera moves over its opening.
   // 55–100%: descend along -Y, while the actual next DOM section enters.
   const progress=clamp(p,0,1),orbit=soft(progress/.22),approach=soft((progress-.22)/.33),drop=soft((progress-.55)/.45);
   const fit=clamp(aspect/.91,.54,1);
   const sequence=clamp(progress/.22,0,1);
   const envelope=(a,b,c,d)=>soft((sequence-a)/(b-a))*(1-soft((sequence-c)/(d-c)));
   // Three composed camera moves. Each starts before its type reveal and
   // recentres after the last word, before the original tunnel transition.
   const shotA=envelope(.075,.155,.405,.43);
   const shotB=envelope(.365,.425,.675,.72);
   const shotC=envelope(.645,.715,.965,.999);
   const digital=clamp(shotB*.96+shotC*.30,0,1);
   const framing=clamp(shotA+shotB+shotC,0,1);
   const side=clamp(shotA-shotB+shotC,-1,1);
   const opening=soft(intro),introRemainder=(1-opening)*(1-orbit);
   const pointerStrength=(1-approach)*(.30+.70*opening);
   // One object in world space. A restrained orbital dolly and camera truck
   // create the alternating compositions; the model no longer slides from
   // one side of the screen to the other or shrinks at each title.
   const angle=lerp(.42,-.33,orbit)+shotA*.38-shotB*.46+shotC*.31+cursor.x*.16*pointerStrength;
   const narrow=compact?0:clamp(1.45/aspect-1,0,.72);
   const radius=8.65+introRemainder*2.65+framing*(.50+narrow*1.7)-shotB*.30;
   let cx=Math.sin(angle)*radius,cz=Math.cos(angle)*radius,cy=.62+shotA*.28+shotB*1.25+shotC*.62+introRemainder*.68+cursor.y*.35*pointerStrength;
   // Move close to the anatomical folds before turning over the throat.
   const macro=Math.sin(Math.PI*clamp((progress-.22)/.17,0,1))**2;
   const tip=soft((progress-.28)/.27);
   const monumental=compact?1:1+.16*clamp((aspect-1.10)/.52,0,1)+.035*(1-framing);
   const brainScale=1.70*fit*monumental*(compact?1.0:1-.10*narrow)*(1-.035*macro);
   // Respect the actual normalized anatomical lower bound, including a
   // small rotation allowance. The model never intersects the split deck.
   const brainY=Math.max(.15,-1.79-(anatomicalBottom-.06)*brainScale);
   cx+=macro*.36;cz-=macro*1.65;cy+=macro*.55;
   cx=lerp(cx,0,tip);cy=lerp(cy,3.25,tip);cz=lerp(cz,.15,tip);
   const travel=lerp(-5.24,SHAFT_LENGTH-9,drop);
   const chamber=soft((travel-101)/18);
   const inner=shaftCenter(travel),ahead=shaftCenter(Math.min(SHAFT_LENGTH,travel+10));
   const enter=soft(drop/.12);
   target.set(0,brainY+macro*.14,0).lerp(ahead,tip);
   if(drop>0){
     // Match the near-axial dolly in Biblioteche and Musei: no spinning
     // camera or exaggerated lateral sway. World -Y is gallery -Z.
     const walk=clamp(travel/SHAFT_LENGTH,0,1);
     cx=inner.x+Math.sin(walk*Math.PI*5)*.09*Math.sin(walk*Math.PI);
     cy=inner.y;cz=inner.z+.15*(1-enter)+.28*chamber;
   }
   camera.up.set(0,Math.cos(tip*Math.PI/2),-Math.sin(tip*Math.PI/2));
   camera.position.set(cx,cy,cz);camera.aspect=aspect;
   // The same restrained lens as the library hall (wider in portrait).
   const galleryLens=(camera.aspect<.85?62:46)-3*chamber;
   camera.fov=lerp((compact?44:38)+framing*(compact?3:4)+shotB*2.0-macro*4.0,galleryLens,tip);
   camera.updateProjectionMatrix();camera.lookAt(target);
   if(framing>.0001){
     const halfH=camera.position.distanceTo(target)*Math.tan(T.MathUtils.degToRad(camera.fov*.5));
     frameRight.set(1,0,0).applyQuaternion(camera.quaternion);
     frameUp.set(0,1,0).applyQuaternion(camera.quaternion);
     truck.set(0,0,0).addScaledVector(frameRight,compact?0:-halfH*aspect*.49*side)
       .addScaledVector(frameUp,compact?-halfH*.39*framing:-halfH*.035*framing);
     camera.position.add(truck);target.add(truck);camera.lookAt(target);
   }
   // Keep architectural verticals straight, like the reference pages.
   if(drop<.001)camera.rotateZ(0);
   cx=camera.position.x;cy=camera.position.y;cz=camera.position.z;
   bg.copy(entryBg).lerp(new T.Color("#080c14"),soft((progress-.33)/.29)).lerp(new T.Color("#101e29"),chamber*.65);scene.background.copy(bg);scene.fog.color.copy(bg);scene.fog.density=.018+.006*approach;
   // A warm broad key, cool contour and a physically positioned light ahead.
   // The tunnel grows darker with distance, rather than glowing uniformly.
   const underground=soft((progress-.43)/.23);
   hemi.intensity=lerp(.45,.21,underground);
   scene.environmentIntensity=lerp(.41,.23,underground);
   scene.fog.density=lerp(.018,.024,underground);
   key.position.set(-3.7+cx*.16,4.1+cy*.12,3.4+cz*.18);key.target.position.set(0,brainY,0);
   key.intensity=2.60*(.12+.88*soft((intro-.16)/.76))*(1-underground*.93);
   rim.position.set(3.4,1.6,-4.2);rim.target.position.set(0,brainY,0);rim.color.set("#b2c9dc");rim.intensity=1.45*(.45+.55*opening)*(1-underground*.94);
   fill.position.set(cx+.65,cy+.65,cz-.15);fill.intensity=lerp(2.4,24,underground);fill.color.set("#d1dce4");
   violet.intensity=2.6*opening*(1-underground);under.intensity=3.0*opening*(1-underground);
   const lightAt=shaftCenter(Math.min(SHAFT_LENGTH-1,travel+7.5));aheadLight.position.copy(lightAt);aheadLight.intensity=28*underground*(.90+.10*Math.sin(time*.40));
   // The same stationary shaft is already visible through the room opening.
   const shaftReveal=soft((progress-.23)/.17)*soft((intro-.36)/.64);
   tubeGroup.visible=shaftReveal>.002;tubeGroup.position.y=0;
   tunnel.update(time,Math.max(0,travel),shaftReveal,dpr);
   const departure=1-soft((progress-.285)/.235);
   neural.rig.visible=departure>.008;
   if(neural.rig.visible||(progress>.22&&progress<.57)){
     neural.rig.position.set(0,brainY,0);
     neural.rig.scale.setScalar(brainScale);
     // A clearly readable lateral anatomical view at entry. Keep the model
     // stable as the existing editorial camera changes perspective.
     neural.brain.rotation.set(-.018,-1.20+cursor.x*.045*pointerStrength,0);
     neural.brain.updateWorldMatrix(true,false);
     neural.update({intro,progress,digital,departure,pixelHeight:h*((!compact&&composer)?Math.min(dpr,1.15):dpr),compact});
   }
   observatory.update({time,progress,intro:opening,framing,side,shots:[shotA,shotB,shotC],compact,dpr,camera,brain:neural.rig,fit});
   transfer.update(clamp((progress-.265)/.285,0,1),neural.brain.matrixWorld,-1.99+tubeGroup.position.y,dpr);
   if(!compact&&composer){try{composer.render();}catch(e){postDisabled=true;releasePost();renderer.render(scene,camera);}}else renderer.render(scene,camera);
   if(!ready){ready=true;onReady?.();}
   schedule();
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;lastFrame=0;if(visible)schedule();else{cancelAnimationFrame(raf);raf=0;}},{rootMargin:"80px"});observer.observe(canvas);
 const resize=new ResizeObserver(schedule);resize.observe(canvas);
 const visibility=()=>{lastFrame=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();};
 const lost=e=>{e.preventDefault();contextLost=true;cancelAnimationFrame(raf);raf=0;onUnavailable?.();};
 const restored=()=>{contextLost=false;ready=false;lastFrame=0;renderW=0;releasePost();schedule();};
 document.addEventListener("visibilitychange",visibility);canvas.addEventListener("webglcontextlost",lost);canvas.addEventListener("webglcontextrestored",restored);
 return {update(progress,point,introProgress=1){p=progress;intro=clamp(introProgress,0,1);cursor={...point};schedule();},dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();document.removeEventListener("visibilitychange",visibility);canvas.removeEventListener("webglcontextlost",lost);canvas.removeEventListener("webglcontextrestored",restored);const materials=new Set(),geometries=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());observatory.dispose();tunnel.dispose?.();env.dispose();releasePost();renderer.dispose();}};
}
