import * as T from "three";

const COL=["#65e9ff","#ad8bff","#69e8c1","#f48cdd","#80aaff","#74e7f2"];
const depth=12.8,stand=8.9,TAU=Math.PI*2;
const v=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=T.MathUtils.clamp;
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function line(group,points,color,opacity=.7,loop=false){
 const g=new T.BufferGeometry().setFromPoints(points),m=new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
 const obj=loop?new T.LineLoop(g,m):new T.Line(g,m);group.add(obj);return obj;
}
function ring(group,r,z,color,opacity=.6,tilt=0,arc=TAU){
 const g=new T.Group();g.position.z=z;g.rotation.x=tilt;group.add(g);
 const pts=Array.from({length:101},(_,i)=>v(Math.cos(arc*i/100)*r,Math.sin(arc*i/100)*r,0));
 line(g,pts,color,opacity);
 return g;
}
function metal(color){return new T.MeshStandardMaterial({color:0x142331,metalness:.76,roughness:.27,emissive:color,emissiveIntensity:.13});}
function glass(color,opacity=.17){return new T.MeshPhysicalMaterial({color,metalness:.15,roughness:.22,transparent:true,opacity,depthWrite:false,clearcoat:1,side:T.DoubleSide,emissive:color,emissiveIntensity:.12});}
function glow(color,opacity=1){return new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity>=1});}
function edged(group,geometry,mat,color,pos,opacity=.6){
 const mesh=new T.Mesh(geometry,mat);mesh.position.copy(pos);group.add(mesh);
 const outline=new T.LineSegments(new T.EdgesGeometry(geometry,25),new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));mesh.add(outline);return mesh;
}
function block(group,w,h,d,x,y,z,mat,color,opacity=.65){return edged(group,new T.BoxGeometry(w,h,d),mat,color,v(x,y,z),opacity);}
function torus(group,r,t,pos,color,rotationX=0,rotationY=0,arc=TAU){
 const mesh=new T.Mesh(new T.TorusGeometry(r,t,8,90,arc),glow(color));mesh.position.copy(pos);mesh.rotation.set(rotationX,rotationY,0);group.add(mesh);return mesh;
}
function orb(group,r,pos,color){const obj=new T.Mesh(new T.SphereGeometry(r,12,8),glow(color));obj.position.copy(pos);group.add(obj);return obj;}
function tube(group,pts,r,color,opacity=1){const curve=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(curve,64,r,8,false),obj=new T.Mesh(g,glow(color,opacity));group.add(obj);return obj;}
function platform(group,color){
 const base=new T.Mesh(new T.CylinderGeometry(1.75,1.93,.16,64),metal(color));base.position.y=-1.52;group.add(base);
 const top=new T.Mesh(new T.CylinderGeometry(1.47,1.47,.07,64),metal(color));top.position.y=-1.40;group.add(top);
 for(const r of [1.32,1.51,1.80])torus(group,r,.012,v(0,-1.34,0),color,Math.PI/2);
 for(let i=0;i<32;i++){const a=i*TAU/32;line(group,[v(Math.cos(a)*1.58,-1.32,Math.sin(a)*1.58),v(Math.cos(a)*1.75,-1.32,Math.sin(a)*1.75)],color,.5);}
}
function lock(group,color,scale=1){
 const g=new T.Group();group.add(g);g.scale.setScalar(scale);
 const m=metal(color);block(g,1.22,.96,.46,0,-.17,0,m,color);
 const arch=Array.from({length:25},(_,i)=>{const a=Math.PI-i*Math.PI/24;return v(Math.cos(a)*.41,.38+Math.sin(a)*.53,0);});
 tube(g,[v(-.41,.21,0),...arch,v(.41,.21,0)],.085,color);
 const hole=new T.Mesh(new T.SphereGeometry(.095,16,12),glow(color));hole.position.set(0,-.09,.24);g.add(hole);
 block(g,.055,.22,.025,0,-.23,.245,glow(color),color,.2);return g;
}
function shield(group,color){
 const s=new T.Shape();s.moveTo(0,1.55);s.bezierCurveTo(.44,1.22,1.0,1.20,1.31,1.14);s.lineTo(1.25,.04);s.bezierCurveTo(1.14,-.85,.56,-1.38,0,-1.63);s.bezierCurveTo(-.56,-1.38,-1.14,-.85,-1.25,.04);s.lineTo(-1.31,1.14);s.bezierCurveTo(-1.0,1.20,-.44,1.22,0,1.55);
 const geom=new T.ExtrudeGeometry(s,{depth:.20,bevelEnabled:true,bevelSize:.055,bevelThickness:.055,bevelSegments:3,steps:1,curveSegments:26});
 const mesh=edged(group,geom,glass(color,.16),color,v(0,.10,.55),.85);
 const outer=s.getPoints(90).map(p=>v(p.x,p.y+.10,.80));line(group,outer,color,.95,true);
 const inner=outer.map(p=>v(p.x*.90,p.y*.90,.81));line(group,inner,"#e1faff",.35,true);
 return mesh;
}
function network(group,color){
 const rng=random(914),pts=[],colors=[],connections=[],c1=new T.Color(color),c2=new T.Color("#b98bff");
 for(let i=0;i<180;i++){
  const side=i%2===0?-1:1,phi=Math.acos(2*rng()-1),theta=TAU*rng(),r=.68+.12*rng();
  const p=v(side*.36+Math.sin(phi)*Math.cos(theta)*r*.77,Math.cos(phi)*r*.95,Math.sin(phi)*Math.sin(theta)*r*.67-.13);
  pts.push(p);const c=c1.clone().lerp(c2,side>0?.7:.06+rng()*.22);colors.push(c.r,c.g,c.b);
 }
 for(let i=0;i<pts.length;i++){const d=pts.map((p,j)=>({j,d:p.distanceToSquared(pts[i])})).filter(o=>o.j>i&&o.d<.19).sort((a,b)=>a.d-b.d).slice(0,3);for(const n of d)connections.push(...pts[i].toArray(),...pts[n.j].toArray());}
 const g=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3)).setAttribute("color",new T.Float32BufferAttribute(colors,3));
 group.add(new T.Points(g,new T.PointsMaterial({vertexColors:true,size:.041,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending})));
 const lg=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(connections,3));group.add(new T.LineSegments(lg,new T.LineBasicMaterial({color,transparent:true,opacity:.47,depthWrite:false,blending:T.AdditiveBlending})));
}
function gateFrame(parent,z,color,index){
 const gate=new T.Group();gate.position.z=z;parent.add(gate);
 const m=metal(color);
 for(const side of [-1,1]){
  block(gate,.25,4.6,.65,side*2.35,.20,0,m,color,.5);
  block(gate,.055,4.05,.10,side*2.17,.20,.37,glow(color,.82),color,.3);
  block(gate,.54,.17,.80,side*2.35,2.45,0,m,color);
  block(gate,.54,.17,.80,side*2.35,-2.05,0,m,color);
  for(let i=0;i<6;i++)block(gate,.13,.06,.025,side*2.35,-1.62+i*.59,.35,glow(color,.65),color,.2);
 }
 block(gate,4.9,.26,.65,0,2.48,0,m,color,.5);
 block(gate,4.45,.055,.12,0,2.29,.35,glow(color,.8),color);
 const hoop=ring(gate,2.02,.08,color,.16,0);
 const model=new T.Group();model.position.set(0,.12,-.2);gate.add(model);
 const rotators=[],scanners=[],packets=[];
 platform(model,color);
 if(index===0){
   const disc=ring(model,1.36,-.13,color,.9);rotators.push({obj:disc,axis:"z",rate:.15});
   torus(model,1.27,.018,v(0,.15,-.06),color);
   for(let i=0;i<9;i++){const a=.5+i*.15;const pts=Array.from({length:55},(_,j)=>{const t=j/54;return v(Math.cos(t*Math.PI*1.6+.6)*a*.9,Math.sin(t*Math.PI*1.6+.6)*a*1.06,.12);});line(model,pts,color,.65);}
   const l=lock(model,color,.88);l.position.z=.30;
   for(let i=0;i<8;i++){const a=i*TAU/8;orb(model,.034,v(Math.cos(a)*1.48,Math.sin(a)*1.48,.08),color);}
 }else if(index===1){
   for(let i=0;i<3;i++){const group=new T.Group();group.position.set((i-1)*1.13,0,(i%2)*-.34);model.add(group);const tint=i===1?"#c5edff":color;for(let j=0;j<3;j++){block(group,.89,.34,.86,0,-.75+j*.47,0,glass(tint,.25),tint);block(group,.70,.033,.035,0,-.75+j*.47,.45,glow(tint,.8),tint);}const r=ring(group,.59,0,tint,.48,Math.PI/2);r.position.y=-.99;rotators.push({obj:r,axis:"z",rate:(i%2?-.25:.25)});}
   for(const x of [-.57,.57])block(model,.025,2.15,1.42,x,.12,0,glass(color,.12),color,.38);
 }else if(index===2){
   const paper=new T.Group();model.add(paper);
   for(let i=0;i<4;i++){const sheet=block(paper,1.55,2.12,.032,(i-1.5)*.045,(i-1.5)*.04,-i*.17,glass(color,.14),color,.78);if(i===0){for(let j=0;j<9;j++)line(sheet,[v(-.58,.65-j*.145,.03),v(.58-(j%3)*.10,.65-j*.145,.03)],"#c2fdf2",.55);}}
   const beam=block(model,1.82,.028,.16,0,-.87,.20,glow(color,.86),color);scanners.push({obj:beam,from:-.92,to:.98});
   for(const side of [-1,1]){block(model,.035,2.34,.035,side*.95,0,.20,glow(color,.6),color);for(let i=0;i<5;i++)orb(model,.032,v(side*1.12,-.82+i*.41,.24),color);}
 }else if(index===3){
   const l=lock(model,color,1.22);l.position.y=.12;
   const a=ring(model,1.47,0,color,.75,.70);rotators.push({obj:a,axis:"z",rate:.25});
   const b=ring(model,1.64,.04,"#76deff",.45,-.66);rotators.push({obj:b,axis:"z",rate:-.18});
   for(let i=0;i<6;i++){const z=-.35+i*.14;const packet=block(model,.15,.15,.15,0,0,z,glass(color,.35),color);packets.push({obj:packet,r:1.54,speed:.42,phase:i*TAU/6,height:.11});}
 }else if(index===4){
   for(let i=0;i<3;i++){const rack=new T.Group();rack.position.set((i-1)*1.22,-.08,i===1?-.22:.14);model.add(rack);for(let j=0;j<5;j++){const y=-.82+j*.37;block(rack,1.0,.29,.88,0,y,0,metal(color),color,.55);block(rack,.66,.025,.025,-.04,y,.455,glow(color,.7),color);orb(rack,.027,v(.39,y,.46),j%2?"#74e7f2":"#b3a5ff");}}
   const bus=ring(model,1.73,0,color,.8,Math.PI/2);bus.position.y=-1.08;rotators.push({obj:bus,axis:"z",rate:.27});
   for(let i=0;i<8;i++){const packet=block(model,.115,.115,.115,0,0,0,glass(color,.4),color);packets.push({obj:packet,r:1.7,speed:.32,phase:i*TAU/8,height:-1.08});}
 }else{
   const core=new T.Group();core.position.y=.12;core.scale.setScalar(.91);model.add(core);
   shield(core,color);network(core,color);
   const l=lock(core,"#a5f8ff",.47);l.position.set(0,-.05,.85);
   const center=orb(core,.066,v(0,.1,.92),"#ffffff");
   for(const [r,t,c] of [[1.75,.52,color],[1.92,-.72,"#c38bff"],[2.05,1.10,color]]){
     const g=ring(core,r,0,c,.7,t);rotators.push({obj:g,axis:"z",rate:r*.12});
     torus(g,r,.009,v(0,0,0),c,0,0,Math.PI*.82);
   }
   for(let i=0;i<12;i++){const packet=block(core,.13,.13,.13,0,0,0,glass(i%2?color:"#bf83ff",.38),i%2?color:"#bf83ff");packets.push({obj:packet,r:1.80+(i%3)*.06,speed:i%2?.34:-.26,phase:i*TAU/12,height:(i%3-1)*.52});}
   const beam=block(core,.018,3.55,.018,0,0,.02,glow(color,.52),color,.2);beam.rotation.z=.025;
 }
 return {gate,model,rotators,scanners,packets,hoop};
}
export function mountMatteoSecurityScene(canvas,{onReady}={}){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:"low-power"});
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.setClearColor(0x06121e,1);
 const scene=new T.Scene();scene.background=new T.Color(0x06121e);scene.fog=new T.FogExp2(0x06121e,.044);
 const camera=new T.PerspectiveCamera(45,1,.08,120);
 scene.add(new T.HemisphereLight(0xb8e9ff,0x15122a,2.15));
 const light=new T.PointLight(0x64dcff,18,22,2);scene.add(light);
 const rear=new T.PointLight(0xb078ff,13,16,2);scene.add(rear);
 const tunnel=new T.Group();scene.add(tunnel);
 const grid=[];
 for(let i=0;i<=36;i++){const z=9-i*2.5;grid.push(-2.78,-1.99,z,2.78,-1.99,z,-2.78,2.74,z,2.78,2.74,z);}
 for(let i=-5;i<=5;i++){const x=i*.55;grid.push(x,-1.99,10,x,-1.99,-77,x,2.74,10,x,2.74,-77);}
 for(const x of [-2.77,2.77])for(const y of [-1.97,-.6,.8,2.7])grid.push(x,y,10,x,y,-77);
 const gridGeometry=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(grid,3));
 tunnel.add(new T.LineSegments(gridGeometry,new T.LineBasicMaterial({color:0x36758a,transparent:true,opacity:.3})));
 for(const x of [-2.66,2.66]){line(tunnel,[v(x,-1.93,10),v(x,-1.93,-77)],"#76d6ee",.57);line(tunnel,[v(x,2.66,10),v(x,2.66,-77)],"#9276ff",.31);}
 const gates=COL.map((c,i)=>gateFrame(tunnel,-i*depth,c,i));
 const rng=random(39281),dust=[];
 for(let i=0;i<1250;i++)dust.push((rng()-.5)*5.5,(rng()-.5)*4.3+.3,10-rng()*87);
 const dustGeometry=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(dust,3));
 scene.add(new T.Points(dustGeometry,new T.PointsMaterial({color:0x83cfe9,size:.022,transparent:true,opacity:.45,depthWrite:false,blending:T.AdditiveBlending})));
 let p=0,cursor={x:0,y:0},raf=0,visible=false,disposed=false,ready=false,lastFrame=0,time=0;
 const schedule=()=>{if(!disposed&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(draw);};
 function draw(now){
   raf=0;if(disposed||!visible||document.hidden)return;
   const mobile=canvas.clientWidth<600;
   if(lastFrame&&now-lastFrame<(mobile?32:22)){schedule();return;}
   time+=lastFrame?Math.min(.06,(now-lastFrame)/1000):0;lastFrame=now;
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h){schedule();return;}
   const dpr=Math.min(window.devicePixelRatio||1,mobile?1.2:1.65);
   if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
   if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.fov=clamp(45/Math.max(.82,camera.aspect),43,56);camera.updateProjectionMatrix();
   const step=clamp(p,0,1)*5,index=Math.min(4,Math.floor(step)),f=step-index;
   const t=f*f*(3-2*f),z=stand-(index+t)*depth;
   const sway=Math.sin(step*Math.PI)*.20;
   camera.position.set(sway+cursor.x*.28,.20+cursor.y*.16,z);
   camera.lookAt(cursor.x*.06,.04+cursor.y*.05,z-12);
   light.position.set(camera.position.x-.4,1.6,z-3.8);rear.position.set(1.8,1.25,z-9);
   light.color.set(COL[Math.min(5,Math.round(step))]);rear.color.set(COL[Math.min(5,Math.round(step)+1)]);
   gates.forEach(({gate,model,rotators,scanners,packets,hoop},i)=>{
     const dist=z-gate.position.z;
     gate.visible=dist>-3&&dist<34;
     model.visible=dist>1.7&&dist<29;
     if(!gate.visible)return;
     // Keep the passage open: the object retracts as the camera crosses its layer.
     const depart=clamp((dist-1.7)/3.3,0,1),arrive=clamp((29-dist)/11,0,1);
     model.scale.setScalar(Math.max(.02,depart*arrive));
     model.rotation.y=Math.sin(time*.44+i)*.095+Math.sin(step*Math.PI)*.075;
     model.position.y=.12+Math.sin(time*.85+i)*.035;
     hoop.rotation.z=time*.10+i;
     rotators.forEach(({obj,axis,rate})=>{obj.rotation[axis]=time*rate;});
     scanners.forEach(({obj,from,to})=>{obj.position.y=T.MathUtils.lerp(from,to,.5+.5*Math.sin(time*1.5));});
     packets.forEach(({obj,r,speed,phase,height})=>{const a=time*speed+phase;obj.position.set(Math.cos(a)*r,height+Math.sin(a*2)*.08,Math.sin(a)*r);obj.rotation.set(a*.4,a,.4);});
   });
   renderer.render(scene,camera);
   if(!ready){ready=true;onReady?.();}
   schedule();
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;lastFrame=0;if(visible)schedule();else{cancelAnimationFrame(raf);raf=0;}},{rootMargin:"80px"});
 observer.observe(canvas);
 const resize=new ResizeObserver(schedule);resize.observe(canvas);
 const visibility=()=>{lastFrame=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();};
 document.addEventListener("visibilitychange",visibility);
 return {update(progress,point){p=progress;cursor={...point};schedule();},dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();document.removeEventListener("visibilitychange",visibility);const materials=new Set(),geometries=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();}};
}
