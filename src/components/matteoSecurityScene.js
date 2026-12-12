import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const depth=13.8,stand=8.5,TAU=Math.PI*2;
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

// Procedural, stylized cortical surface: real 3D geometry, not anatomical scan.
// Bilateral folded hemispheres, a smaller cerebellum, a stem and a neural network.
function corticalPoint(side,u,t){
 const a=Math.sin(u)*Math.cos(t),b=Math.cos(u),c=Math.sin(u)*Math.sin(t);
 const warp=.6*Math.sin(4*t+3*u)+.33*Math.sin(7*u-2*t);
 const folds=Math.pow(.5+.5*Math.sin(13*t+9*u+warp*3.2),.38);
 const secondary=.5+.5*Math.sin(22*u-5*t+1.4*Math.sin(5*t));
 const relief=.925+.070*folds+.027*secondary;
 const broad=1+.09*Math.sin(3*t+u)*Math.sin(u)**2;
 const x=side*(.70+.65*a*relief*broad);
 const y=.12+b*.91*relief*(1-.12*Math.max(0,-b))+.08*c;
 const z=c*1.12*relief*(1-.11*Math.max(0,-b))+.035*Math.cos(4*t)*Math.sin(u);
 return v(x,y,z);
}
function corticalGeometry(side){
 const cols=112,rows=76,positions=[],indices=[];
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)positions.push(...corticalPoint(side,.001+(Math.PI-.002)*i/rows,TAU*j/cols).toArray());
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const k=i*(cols+1)+j,n=k+cols+1;
   if(side>0)indices.push(k,n,k+1,k+1,n,n+1);
   else indices.push(k,k+1,n,k+1,n+1,n);
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function haloTexture(){
 const canvas=document.createElement("canvas");canvas.width=64;canvas.height=64;
 const ctx=canvas.getContext("2d");const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
 gradient.addColorStop(0,"rgba(255,255,255,1)");gradient.addColorStop(.10,"rgba(255,255,255,.95)");gradient.addColorStop(.27,"rgba(255,255,255,.36)");gradient.addColorStop(.60,"rgba(255,255,255,.06)");gradient.addColorStop(1,"rgba(255,255,255,0)");
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const tex=new T.CanvasTexture(canvas);return tex;
}

// MRI-derived surface, original STL distributed separately under CC BY-SA 3.0.
// The thin brainstem identifies the inferior axis; rotations preserve handedness.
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
 const p=geo.attributes.position,color=new Float32Array(p.count*3),ca=new T.Color("#48cde8"),cb=new T.Color("#ad8dff"),mix=new T.Color();
 for(let i=0;i<p.count;i++){mix.copy(ca).lerp(cb,clamp(.5+p.getX(i)*.45,0,1));color.set([mix.r,mix.g,mix.b],i*3);}
 geo.setAttribute("color",new T.BufferAttribute(color,3));geo.computeBoundingSphere();
 return geo;
}
function sampledSurface(geo,count,rng){
 const p=geo.attributes.position,idx=geo.index,triangles=idx.count/3,cumulative=new Float64Array(triangles);
 const a=v(0,0,0),b=v(0,0,0),c=v(0,0,0),u=v(0,0,0),w=v(0,0,0);let sum=0;
 for(let i=0;i<triangles;i++){a.fromBufferAttribute(p,idx.getX(i*3));b.fromBufferAttribute(p,idx.getX(i*3+1));c.fromBufferAttribute(p,idx.getX(i*3+2));sum+=u.subVectors(b,a).cross(w.subVectors(c,a)).length();cumulative[i]=sum;}
 const out=[];
 for(let i=0;i<count;i++){const value=rng()*sum;let l=0,h=triangles-1;while(l<h){const mid=(l+h)>>1;if(cumulative[mid]<value)l=mid+1;else h=mid;}a.fromBufferAttribute(p,idx.getX(l*3));b.fromBufferAttribute(p,idx.getX(l*3+1));c.fromBufferAttribute(p,idx.getX(l*3+2));let q=rng(),s=rng();if(q+s>1){q=1-q;s=1-s;}out.push(a.clone().addScaledVector(u.subVectors(b,a),q).addScaledVector(w.subVectors(c,a),s));}
 return out;
}

function brainRig(parent,texture,mri){
 const rig=new T.Group();parent.add(rig);
 const brain=new T.Group();rig.add(brain);
 const rng=random(91481),points=[],colors=[],nodes=[],connections=[],paths=[];
 const colorA=new T.Color("#61dafa"),colorB=new T.Color("#b98bff");
 if(mri){
   const mat=new T.MeshPhysicalMaterial({vertexColors:true,color:0xffffff,emissive:0x0b4162,emissiveIntensity:.42,metalness:.18,roughness:.36,clearcoat:.65,clearcoatRoughness:.32,transparent:true,opacity:.73,depthWrite:true,side:T.DoubleSide});
   const mesh=new T.Mesh(mri,mat);mesh.renderOrder=2;brain.add(mesh);
   const sampled=sampledSurface(mri,7200,rng);
   for(let i=0;i<sampled.length;i++){
     const p=sampled[i];points.push(...p.toArray());const c=colorA.clone().lerp(colorB,clamp(.5+p.x*.45,0,1)).multiplyScalar(.85+.3*rng());colors.push(c.r,c.g,c.b);
     if(i%36===0)nodes.push({p:p.clone(),side:p.x<0?-1:1});
   }
 }else{
 for(const side of [-1,1]){
   const tint=side<0?"#3bbbdc":"#a173ff";
   const material=new T.MeshPhysicalMaterial({color:tint,emissive:tint,emissiveIntensity:.20,metalness:.22,roughness:.32,clearcoat:1,clearcoatRoughness:.26,transparent:true,opacity:.37,side:T.DoubleSide,depthWrite:false});
   const geo=corticalGeometry(side);const hemisphere=new T.Mesh(geo,material);hemisphere.renderOrder=3;brain.add(hemisphere);
   for(let i=0;i<2200;i++){
      const u=Math.acos(1-2*rng()),t=rng()*TAU,p=corticalPoint(side,u,t);
      p.x+=side*.009;p.y+=.006;points.push(...p.toArray());
      const c=colorA.clone().lerp(colorB,side>0?.55+.4*rng():.05+.28*rng()).multiplyScalar(.65+.45*rng());colors.push(c.r,c.g,c.b);
      if(i%24===0)nodes.push({p:p.clone(),side});
   }
   for(let j=0;j<8;j++){
     const u=.29+j*.35,curve=Array.from({length:100},(_,k)=>{const t=TAU*k/99;return corticalPoint(side,u+.04*Math.sin(t*5+j),t);});
     line(brain,curve,tint,.19);
   }
   const cb=new T.Mesh(new T.SphereGeometry(.37,40,26),glass(tint,.30));cb.position.set(side*.36,-.65,-.70);cb.scale.set(1,.70,1.18);brain.add(cb);
   for(let i=0;i<7;i++){const y=-.84+i*.065;line(brain,Array.from({length:50},(_,j)=>{const a=j*TAU/49;return v(side*.36+.35*Math.cos(a),y,-.70+.38*Math.sin(a));}),tint,.29);}
 }
 tube(brain,[v(0,-.55,-.4),v(0,-.87,-.37),v(.02,-1.07,-.29)],.10,"#80c9f3",.43);
 }
 for(let i=0;i<nodes.length;i++){
   const a=nodes[i];const near=nodes.map((b,j)=>({b,j,d:a.p.distanceToSquared(b.p)})).filter(x=>x.j>i&&x.d<.39).sort((a,b)=>a.d-b.d).slice(0,3);
   for(const n of near){connections.push(...a.p.toArray(),...n.b.p.toArray());paths.push([a.p,n.b.p]);}
 }
 // A few conceptual inter-hemispheric links, not a medical model.
 for(let i=0;i<12;i++){const a=nodes[i*4].p,b=nodes[92+i*3]?.p||nodes[nodes.length-1].p;connections.push(...a.toArray(),...b.toArray());paths.push([a,b]);}
 const cloudG=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(points,3)).setAttribute("color",new T.Float32BufferAttribute(colors,3));
 const cloud=new T.Points(cloudG,new T.PointsMaterial({vertexColors:true,size:.029,map:texture,transparent:true,opacity:.92,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));cloud.renderOrder=5;brain.add(cloud);
 const links=new T.LineSegments(new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(connections,3)),new T.LineBasicMaterial({color:0x9be5ff,transparent:true,opacity:.27,depthWrite:false,blending:T.AdditiveBlending}));links.renderOrder=4;brain.add(links);
 const nodeG=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(nodes.flatMap(x=>x.p.toArray()),3));
 const dots=new T.Points(nodeG,new T.PointsMaterial({color:0xa9d9ff,map:texture,size:.080,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));dots.renderOrder=6;brain.add(dots);
 const pulseCount=82,pulseAttr=new T.BufferAttribute(new Float32Array(pulseCount*3),3);pulseAttr.setUsage(T.DynamicDrawUsage);
 const pulseG=new T.BufferGeometry().setAttribute("position",pulseAttr);
 const pulses=new T.Points(pulseG,new T.PointsMaterial({color:0xe6fcff,map:texture,size:.14,transparent:true,opacity:.90,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));pulses.frustumCulled=false;pulses.renderOrder=7;brain.add(pulses);
 const orbit=new T.Group();rig.add(orbit);
 const rings=[];
 for(const [r,tilt,c] of [[1.82,.78,"#65e9ff"],[1.99,-.62,"#ad8bff"],[2.15,1.16,"#69e8c1"]]){
   const g=ring(orbit,r,0,c,.45,tilt);torus(g,r,.009,v(0,0,0),c,0,0,Math.PI*.65);rings.push(g);
 }
 const layerNodes=[],layerLinks=[];
 for(let i=0;i<12;i++){
   const a=i*TAU/12,n=new T.Group();n.position.set(Math.cos(a)*2.1,Math.sin(a)*1.46,Math.sin(a*2)*.34);orbit.add(n);
   const cube=block(n,.18,.18,.18,0,0,0,glass("#5089a1",.18),"#65e9ff",.45);
   const h=new T.Sprite(new T.SpriteMaterial({map:texture,color:0x74e7ff,transparent:true,opacity:.25,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));h.scale.set(.45,.45,1);n.add(h);
   const link=line(orbit,[v(0,0,0),n.position.clone()],"#82c9de",.12);
   layerNodes.push({n,cube,h});layerLinks.push(link);
 }
 const finalShield=new T.Group();rig.add(finalShield);shield(finalShield,"#83efff");finalShield.scale.set(1.34,.86,1);finalShield.visible=false;
 const plinth=new T.Group();rig.add(plinth);plinth.position.y=-1.05;plinth.scale.setScalar(.76);
 platform(plinth,"#65e9ff");
 const glowSprite=new T.Sprite(new T.SpriteMaterial({map:texture,color:0x3ecdf4,opacity:.30,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));glowSprite.scale.set(5.3,4.0,1);glowSprite.position.z=-1.6;rig.add(glowSprite);
 return {rig,brain,cloud,orbit,rings,layerNodes,layerLinks,finalShield,pulses,pulseAttr,paths,glowSprite,plinth};
}
function tagPlate(group,color,x,y,z,w=1.22){
 return block(group,w,.70,.13,x,y,z,glass(color,.16),color,.85);
}
function checkmark(group,color,x,y,z,scale=1){
 const g=new T.Group();group.add(g);g.position.set(x,y,z);g.scale.setScalar(scale);
 tube(g,[v(-.22,0,0),v(-.05,-.16,0),v(.27,.20,0)],.034,color);return g;
}
// One separate model for each of the twelve original controls.
function controlModel(parent,index,color){
 const g=new T.Group();parent.add(g);const motion=[];
 const m=metal(color),glassM=glass(color,.24),lit=glow(color,.82);
 const box=(w,h,d,x,y,z,mat=m)=>block(g,w,h,d,x,y,z,mat,color,.7);
 if(index===0){
   const badge=box(1.4,1.55,.18,0,.03,0,glassM);
   const portrait=new T.Mesh(new T.SphereGeometry(.22,22,14),lit);portrait.position.set(-.31,.27,.15);g.add(portrait);
   torus(g,.29,.012,v(-.31,.27,.15),color);
   for(let j=0;j<3;j++)box(.42,.035,.02,.28,.40-j*.19,.14,lit);
   lock(g,color,.45).position.set(.25,-.40,.17);
   checkmark(g,color,-.37,-.43,.17,.65);
 }else if(index===1){
   for(let r=0;r<3;r++)for(let c=0;c<3;c++){
     const x=(c-1)*.52,y=(1-r)*.48;box(.45,.38,.16,x,y,0,glassM);
     if((r+c)%3!==1)checkmark(g,color,x,y,.13,.42);
     else{line(g,[v(x-.13,y,.13),v(x+.13,y,.13)],color,.5);}
   }
   box(1.72,.035,.035,0,.85,.07,lit);box(1.72,.035,.035,0,-.85,.07,lit);
 }else if(index===2){
   for(let i=0;i<3;i++){const x=(i-1)*.61;for(let j=0;j<3;j++){box(.49,.30,.67,x,-.48+j*.39,0,glassM);box(.35,.024,.025,x,-.48+j*.39,.36,lit);}lock(g,color,.25).position.set(x,.76,0);}
   for(const x of [-.30,.30])box(.025,1.58,.85,x,0,0,glassM);
 }else if(index===3){
   for(let i=0;i<3;i++){const p=tagPlate(g,color,0,.56-i*.52,-i*.06,1.53);line(p,[v(-.54,.08,.08),v(.10,.08,.08)],color,.8);line(p,[v(-.54,-.08,.08),v(-.08,-.08,.08)],color,.5);checkmark(p,color,.49,0,.10,.55);}
 }else if(index===4){
   const body=box(.94,.94,.33,0,0,0,glassM);
   for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i*3+j*5)%4!==0)box(.075,.075,.025,(j-2.5)*.13,(i-2.5)*.13,.185,lit);
   const r=ring(g,1.02,0,color,.65,.52);motion.push({kind:"spin",obj:r,speed:.40});
   const signed=lock(g,color,.37);signed.position.set(.66,-.50,.38);
 }else if(index===5){
   box(.42,1.60,.55,0,0,0,m);box(.10,1.38,.03,0,0,.30,lit);
   for(let i=0;i<3;i++){const y=(i-1)*.50;for(const x of [-.78,.78])box(.37,.26,.38,x,y,0,glassM);line(g,[v(-.60,y,.10),v(-.22,y,.10),v(.22,y,.10),v(.60,y,.10)],color,.7);}
   const packet=box(.13,.13,.13,0,0,.18,lit);motion.push({kind:"travel",obj:packet,axis:"x",from:-.95,to:.95,speed:.8});
 }else if(index===6){
   box(1.03,1.38,.06,0,0,0,glassM);for(let i=0;i<6;i++)line(g,[v(-.38,.50-i*.16,.05),v(.35-(i%3)*.10,.50-i*.16,.05)],color,.65);
   const scan=box(1.21,.028,.14,0,.63,.12,lit);motion.push({kind:"travel",obj:scan,axis:"y",from:-.62,to:.62,speed:.65});
   checkmark(g,color,.61,-.58,.16,.63);
 }else if(index===7){
   box(1.33,1.42,.78,0,0,0,m);box(1.13,1.19,.10,0,0,.45,glassM);
   const dial=torus(g,.37,.036,v(0,.04,.55),color);motion.push({kind:"spin",obj:dial,speed:.22});
   for(let i=0;i<8;i++){const a=i*TAU/8;line(g,[v(.27*Math.cos(a),.04+.27*Math.sin(a),.56),v(.33*Math.cos(a),.04+.33*Math.sin(a),.56)],color,.65);}
   lock(g,color,.34).position.set(0,.04,.62);
 }else if(index===8){
   for(let i=0;i<3;i++)for(let j=0;j<4;j++){const x=(i-1)*.58,y=(j-1.5)*.33;box(.48,.25,.55,x,y,0,m);box(.28,.023,.02,x-.04,y,.29,lit);orb(g,.023,v(x+.16,y,.30),color);}
   line(g,[v(-.62,-.80,.05),v(0,-.97,.05),v(.62,-.80,.05)],color,.8);
 }else if(index===9){
   for(let i=0;i<4;i++){const w=1.55-i*.31,y=.68-i*.40;box(w,.038,w*.65,0,y,0,glassM);for(let j=0;j<4;j++)line(g,[v(-w*.5,y,(j-1.5)*w*.16),v(w*.5,y,(j-1.5)*w*.16)],color,.55);}
   const token=box(.15,.15,.15,0,.75,.10,lit);motion.push({kind:"travel",obj:token,axis:"y",from:-.84,to:.87,speed:.68});
   checkmark(g,color,0,-.96,.14,.56);
 }else if(index===10){
   const shell=new T.Group();g.add(shell);shield(shell,color);shell.scale.setScalar(.48);
   for(let i=0;i<8;i++){const a=i*TAU/8;const packet=box(.10,.10,.10,Math.cos(a)*.95,Math.sin(a)*.83,.45,glow(i%3?"#ff8b9b":color,.85));motion.push({kind:"pulse",obj:packet,phase:a});}
 }else{
   const pts=[v(0,0,.09),v(-.62,.65,0),v(.60,.62,0),v(-.76,-.22,.02),v(.77,-.16,.02),v(-.38,-.72,0),v(.45,-.68,0)];
   pts.forEach((p,i)=>{const node=box(i?.24:.42,i?.24:.42,.24,p.x,p.y,p.z,glassM);if(i)line(g,[pts[0],p],color,.7);});
   checkmark(g,color,0,0,.26,.52);const r=ring(g,1.0,0,color,.43,.27);motion.push({kind:"spin",obj:r,speed:.30});
 }
 // Secondary cinematic details, independent of the explanatory UI.
 if(index===0){
   const iris=new T.Group();g.add(iris);iris.position.z=-.42;
   for(let i=0;i<8;i++){const a=i*TAU/8,part=new T.Group();part.rotation.z=a;iris.add(part);block(part,.29,.72,.10,0,.92,0,metal(color),color,.68);block(part,.055,.59,.032,-.10,.92,.07,glow(color,.82),color,.3);}
   motion.push({kind:"spin",obj:iris,speed:.12});
 }else if(index===1){
   for(let i=0;i<3;i++){const frame=ring(g,1.0+i*.11,-.18-i*.14,color,.30-i*.06,.15,TAU*.76);motion.push({kind:"spin",obj:frame,speed:(i%2?-.12:.12)});}
 }else if(index===2){
   for(const x of [-.61,0,.61]){const vault=new T.Group();vault.position.set(x,0,-.08);g.add(vault);const cage=block(vault,.57,1.80,.88,0,0,0,glass(color,.055),color,.58);cage.renderOrder=3;}
 }else if(index===3){
   const verify=ring(g,1.08,-.28,color,.54,.75,TAU*.8);motion.push({kind:"spin",obj:verify,speed:.18});
 }else if(index===4){
   for(let i=0;i<3;i++){const r=ring(g,.97+i*.17,-.1-i*.11,i===1?"#f5d2ff":color,.64-i*.12,.34+i*.31,TAU*.82);motion.push({kind:"spin",obj:r,speed:(i%2?-1:1)*(.18+i*.06)});}
   for(let i=0;i<12;i++){const a=i*TAU/12;const p=orb(g,.035,v(Math.cos(a)*1.24,Math.sin(a)*1.24,-.1),color);motion.push({kind:"pulse",obj:p,phase:i*.7});}
 }else if(index===5){
   const gate=ring(g,1.16,-.28,color,.56,.11);motion.push({kind:"spin",obj:gate,speed:.10});
   for(const sign of [-1,1]){const p=box(.13,.13,.13,sign*.76,-.77,.16,lit);motion.push({kind:"travel",obj:p,axis:"y",from:-.78,to:.78,speed:.35});}
 }else if(index===6){
   for(let i=0;i<3;i++){const plane=box(1.02,1.38,.025,0,0,-.14-i*.13,glass(color,.07));plane.renderOrder=1;}
   const scanner=ring(g,1.12,-.25,color,.42,.18,TAU*.85);motion.push({kind:"spin",obj:scanner,speed:.11});
 }else if(index===7){
   for(let i=0;i<10;i++){const a=i*TAU/10;const bolt=box(.095,.095,.075,.53*Math.cos(a),.58*Math.sin(a),.45,m);bolt.rotation.z=a;}
   const seal=ring(g,.80,.52,color,.46,.0,TAU*.8);motion.push({kind:"spin",obj:seal,speed:-.12});
 }else if(index===8){
   for(let i=0;i<3;i++){const bus=ring(g,.55+i*.23,-.27-i*.11,color,.35,1.10,TAU*.74);bus.position.y=-.83;motion.push({kind:"spin",obj:bus,speed:.11+i*.045});}
 }else if(index===9){
   for(let i=0;i<6;i++){const a=i*TAU/6;const p=box(.09,.09,.09,.58*Math.cos(a),.85,.58*Math.sin(a),lit);motion.push({kind:"travel",obj:p,axis:"y",from:-.82,to:.93,speed:.25+i*.045});}
 }else if(index===10){
   for(let i=0;i<3;i++){const r=ring(g,.95+i*.18,-.21-i*.14,color,.4-i*.07,.3+i*.3,TAU*.85);motion.push({kind:"spin",obj:r,speed:.12+i*.07});}
 }else if(index===11){
   for(let i=0;i<3;i++){const r=ring(g,1.05+i*.17,-.12-i*.18,color,.40-i*.08,.45+i*.36,TAU*.8);motion.push({kind:"spin",obj:r,speed:(i%2?-1:1)*(.12+i*.045)});}
 }
 return {g,motion};
}
// Director's camera marks: position relative to each world-fixed subject, vertical
// target and lens. A continuous eased track connects the marks in real space.
const SHOTS=[
 {x:1.55,y:1.10,d:8.7,tx:-.22,ty:.03,fov:39,roll:-.015,scale:1.5,bg:"#071321",fog:.025},
 {x:-2.2,y:.75,d:7.8,tx:-.48,ty:.05,fov:40,roll:.025,scale:2.05,bg:"#071924",fog:.042},
 {x:1.65,y:2.65,d:7.4,tx:-.42,ty:.04,fov:39,roll:-.025,scale:2.15,bg:"#111329",fog:.037},
 {x:-2.75,y:1.55,d:8.4,tx:-.44,ty:.04,fov:42,roll:.018,scale:2.15,bg:"#170d27",fog:.038},
 {x:.7,y:3.25,d:6.8,tx:-.42,ty:.02,fov:40,roll:-.022,scale:2.05,bg:"#061d1a",fog:.034},
 {x:2.75,y:.80,d:7.2,tx:-.32,ty:.05,fov:41,roll:-.045,scale:2.2,bg:"#210e29",fog:.031},
 {x:-2.35,y:1.65,d:8.6,tx:-.45,ty:.03,fov:43,roll:.032,scale:2.1,bg:"#081a31",fog:.039},
 {x:.9,y:2.45,d:7.1,tx:-.36,ty:.02,fov:39,roll:-.018,scale:2.1,bg:"#07221f",fog:.031},
 {x:-2.3,y:.55,d:7.6,tx:-.42,ty:.07,fov:38,roll:.023,scale:2.25,bg:"#171125",fog:.045},
 {x:2.85,y:2.3,d:8.3,tx:-.5,ty:.01,fov:43,roll:-.03,scale:2.3,bg:"#07152e",fog:.039},
 {x:.40,y:3.55,d:7.7,tx:-.38,ty:.04,fov:42,roll:.01,scale:2.2,bg:"#0a201c",fog:.033},
 {x:-2.05,y:.85,d:8.1,tx:-.43,ty:.02,fov:41,roll:.03,scale:2.18,bg:"#25121c",fog:.035},
 {x:2.3,y:2.0,d:7.6,tx:-.38,ty:.04,fov:42,roll:-.028,scale:2.15,bg:"#10182e",fog:.027},
 {x:1.1,y:.95,d:9.1,tx:-.18,ty:.02,fov:39,roll:0,scale:1.65,bg:"#071c26",fog:.024}
];
function batchBoxes(parent,items,color,surface=0x10202e,opacity=.95){
 if(!items.length)return;
 const mat=new T.MeshStandardMaterial({color:surface,metalness:.65,roughness:.35,emissive:color,emissiveIntensity:.065,transparent:opacity<1,opacity,depthWrite:opacity>=.95});
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,items.length);
 const o=new T.Object3D();
 items.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.scale.set(q[3],q[4],q[5]);o.rotation.set(q[6]||0,q[7]||0,q[8]||0);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});
 parent.add(mesh);return mesh;
}
function strokes(parent,segments,color,opacity=.5){
 const g=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(segments,3));
 const obj=new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));parent.add(obj);return obj;
}
function stageFloor(g,color,radius=4.2){
 const floor=new T.Mesh(new T.CylinderGeometry(radius,radius,.14,72),new T.MeshStandardMaterial({color:0x101a24,metalness:.78,roughness:.25,emissive:color,emissiveIntensity:.055}));floor.position.y=-2.12;g.add(floor);
 for(let i=0;i<3;i++)torus(g,radius-.10-i*.33,.018,v(0,-2.035,0),color,Math.PI/2,0,TAU*(.72+i*.11));
 const seg=[];for(let i=0;i<48;i++){const a=i*TAU/48;seg.push(Math.cos(a)*(radius-.77),-2.02,Math.sin(a)*(radius-.77),Math.cos(a)*(radius-.47),-2.02,Math.sin(a)*(radius-.47));}
 strokes(g,seg,color,.58);
}
function atmosphere(g,color,texture,position,scale,opacity=.19){
 const s=new T.Sprite(new T.SpriteMaterial({map:texture,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));s.position.copy(position);s.scale.set(scale,scale,1);g.add(s);return s;
}
function buildEnvironment(g,index,color,texture){
 const env=new T.Group();g.add(env);
 const anim=[],boxes=[],segments=[];
 const rng=random(8901+index*137);
 const segment=(a,b)=>segments.push(...a.toArray(),...b.toArray());
 const kind=index===0||index===13?"core":index===1||index===6?"gate":index===2||index===12?"graph":index===3||index===8?"vault":index===4||index===7||index===10?"scan":index===5?"crypto":index===9?"servers":"shield";
 stageFloor(env,color,kind==="core"?4.65:4.20);
 atmosphere(env,color,texture,v(0,.15,-3.5),12,.20);
 if(kind==="core"){
   // Open, almost cathedral-like cylindrical space, not another small box.
   for(let i=0;i<12;i++){
     const a=i*TAU/12,x=Math.cos(a)*4.8,z=Math.sin(a)*4.8;
     boxes.push([x,1.3,z,.21,6.65,.42,0,-a,0]);
     segment(v(x,-1.92,z),v(x,4.6,z));
     if(i%3===0)atmosphere(env,color,texture,v(x,2.4,z),2.6,.14);
   }
   for(const [r,y] of [[4.7,3.8],[4.4,3.2],[3.6,-1.84]]){
     const hoop=torus(env,r,.023,v(0,y,0),color,Math.PI/2,0,TAU*.92);
     anim.push({obj:hoop,axis:"z",rate:.035});
   }
   for(let i=0;i<18;i++){
     const a=i*TAU/18;const r=4.0;segment(v(Math.cos(a)*r,-1.96,Math.sin(a)*r),v(Math.cos(a)*r*.58,-1.96,Math.sin(a)*r*.58));
   }
 }else if(kind==="gate"){
   const count=index===1?4:6;
   for(let j=0;j<count;j++){
     const z=-3.8+j*.92,w=3.55-j*.10;
     for(const side of [-1,1]){
       boxes.push([side*w,.50,z,.31,5.25,.44]);
       segment(v(side*(w-.2),-1.82,z+.25),v(side*(w-.2),2.96,z+.25));
       if(index===6)for(let k=0;k<4;k++)boxes.push([side*(w+.45),-.9+k*.73,z,.48,.20,.63]);
     }
     boxes.push([0,3.12,z,w*2+.28,.23,.42]);
     segment(v(-w,2.94,z+.25),v(w,2.94,z+.25));
   }
 }else if(kind==="graph"){
   const positions=[];
   for(let i=0;i<42;i++){
     const a=i*2.39996323,r=2.95+rng()*1.45,y=-1.52+rng()*5.1;
     const p=v(Math.cos(a)*r,y,-2.9+Math.sin(a)*1.9-rng()*1.8);
     positions.push(p);boxes.push([p.x,p.y,p.z,.12,.12,.12,0,a,.3]);
     if(i%7===0)atmosphere(env,color,texture,p,.7,.25);
   }
   positions.forEach((p,i)=>{for(const q of positions.slice(i+1,i+5))if(p.distanceTo(q)<3.05)segment(p,q);});
   const rail=ring(env,3.65,-2,color,.35,.30,TAU*.9);anim.push({obj:rail,axis:"z",rate:.08});
 }else if(kind==="vault"){
   for(const side of [-1,1])for(let row=0;row<3;row++)for(let col=0;col<4;col++){
     const x=side*(3.25+col*.62),y=-1.3+row*1.27,z=-1.5-col*.44;
     boxes.push([x,y,z,.54,1.09,.92,0,side*.12,0]);
     segment(v(x-.17,y+.34,z+.49),v(x+.17,y+.34,z+.49));
   }
   for(let i=0;i<5;i++){
     const r=2.76+i*.22;const h=ring(env,r,-3.4-i*.16,color,.16+i*.028,0,TAU*.78);
     anim.push({obj:h,axis:"z",rate:(i%2?-1:1)*.025});
   }
 }else if(kind==="scan"){
   for(const side of [-1,1]){
     boxes.push([side*3.4,.15,-1.0,.22,4.3,2.6]);
     for(let i=0;i<11;i++){const y=-1.58+i*.36;segment(v(side*3.22,y,.20),v(side*3.22,y,-2.4));}
   }
   const plane=new T.Group();env.add(plane);
   for(let i=-5;i<=5;i++){const x=i*.57;segment(v(x,-1.95,-3.1),v(x,-1.95,2.2));}
   const scanner=block(plane,6.5,.025,.035,0,1.55,-2.45,glow(color,.8),color,.35);
   anim.push({obj:scanner,axis:"y",rate:.50,travel:1.45,base:.10});
   for(let i=0;i<3;i++){const h=ring(env,2.68+i*.22,-3.1-i*.35,color,.23,Math.PI*.09,TAU*.82);anim.push({obj:h,axis:"z",rate:.04+i*.025});}
 }else if(kind==="crypto"){
   for(let i=0;i<7;i++){
     const r=2.7+i*.26,h=ring(env,r,-1.8-i*.16,i%2?"#b293ff":color,.34,Math.sin(i)*.45,TAU*.84);
     anim.push({obj:h,axis:"z",rate:(i%2?-1:1)*(.035+i*.013)});
     for(let j=0;j<10;j++){const a=j*TAU/10+i*.19;boxes.push([Math.cos(a)*r,Math.sin(a)*r,-1.8-i*.16,.095,.095,.24,0,a,a]);}
   }
 }else if(kind==="servers"){
   for(const side of [-1,1])for(let i=0;i<7;i++){
     const x=side*(3.15+(i%2)*.22),z=2.2-i*.95;
     boxes.push([x,-.06,z,.63,3.8,.72]);
     for(let j=0;j<10;j++){const y=-1.6+j*.32;segment(v(x-.20,y,z+.38),v(x+.20,y,z+.38));}
   }
   for(let i=0;i<5;i++){const y=2.55+i*.17;segment(v(-3.3,y,2.2),v(-3.3,y,-4.5));segment(v(3.3,y,2.2),v(3.3,y,-4.5));}
 }else{
   // Layered curved perimeter, an abstract defensive dome.
   for(let k=0;k<4;k++){
     const r=3.1+k*.36;
     const hoop=ring(env,r,-2.3-k*.32,color,.28,Math.PI*.08*k,TAU*.88);
     anim.push({obj:hoop,axis:"z",rate:.035+k*.019});
   }
   for(let i=0;i<30;i++){
     const a=i*TAU/30,r=3.45;const x=r*Math.cos(a),y=r*Math.sin(a);
     boxes.push([x,y,-3.5,.19,.36,.15,0,0,a]);
     segment(v(x,y,-3.5),v(x*1.11,y*1.11,-3.8));
   }
 }
 batchBoxes(env,boxes,color,0x132331);
 if(segments.length)strokes(env,segments,color,.42);
 return {env,anim};
}
function station(parent,index,color,texture){
 const g=new T.Group();parent.add(g);g.position.z=-index*depth;
 const {env,anim}=buildEnvironment(g,index,color,texture);
 const model=index>0&&index<13?controlModel(g,index-1,color):null;
 if(model){
   const pedestal=new T.Group();g.add(pedestal);pedestal.position.y=-.5;pedestal.scale.setScalar(1.28);
   platform(pedestal,color);
   model.g.position.set(0,.34,0);model.g.scale.setScalar(SHOTS[index].scale);
 }
 return {g,env,anim,model};
}
export async function mountMatteoSecurityScene(canvas,{palette,onReady,onUnavailable,onModel,onProject}={}){
 let mri=null;try{mri=await loadMRI();}catch(e){console.warn("OXO MRI model fallback:",e.message);}onModel?.(mri?"mri":"procedural");
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:"high-performance"});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;renderer.setClearColor(0x050b16,1);
 const scene=new T.Scene();scene.background=new T.Color(0x050b16);scene.fog=new T.FogExp2(0x050b16,.032);
 const camera=new T.PerspectiveCamera(42,1,.10,250);
 let composer=null,bloom=null,renderPass=null,outputPass=null,postDisabled=false;
 const releasePost=()=>{bloom?.dispose();renderPass?.dispose?.();outputPass?.dispose?.();composer?.dispose();composer=null;bloom=null;renderPass=null;outputPass=null;};
 const postProcess=()=>{if(composer||postDisabled)return;try{composer=new EffectComposer(renderer);renderPass=new RenderPass(scene,camera);bloom=new UnrealBloomPass(new T.Vector2(1,1),.47,.56,.75);outputPass=new OutputPass();composer.addPass(renderPass);composer.addPass(bloom);composer.addPass(outputPass);}catch(e){postDisabled=true;releasePost();}};
 scene.add(new T.HemisphereLight(0xc0eaff,0x211831,2.25));
 const front=new T.PointLight(0x65e9ff,25,24,2);scene.add(front);
 const back=new T.PointLight(0xa982ff,20,20,2);scene.add(back);
 const texture=haloTexture(),neural=brainRig(scene,texture,mri);
 const brainMaterials=new Map();neural.brain.traverse(o=>{if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats)if(m.transparent)brainMaterials.set(m,m.opacity);}});
 const world=new T.Group();scene.add(world);
 const far=-(palette.length-1)*depth-15,lines=[];
 for(let z=12;z>far;z-=3.4)lines.push(-5.4,-2.22,z,5.4,-2.22,z);
 for(let i=-9;i<=9;i++){const x=i*.6;lines.push(x,-2.22,12,x,-2.22,far); }
 const grid=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(lines,3));
 world.add(new T.LineSegments(grid,new T.LineBasicMaterial({color:0x36758a,transparent:true,opacity:.25})));
 for(const x of [-4.7,4.7])line(world,[v(x,-2.16,12),v(x,-2.16,far)],"#4ac6df",.35);
 const stations=palette.map((color,i)=>station(world,i,color,texture));
 const rng=random(39281),dust=[];
 for(let i=0;i<2100;i++)dust.push((rng()-.5)*12,(rng()-.5)*7.5+.7,12-rng()*(12-far));
 const dustGeometry=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(dust,3));
 scene.add(new T.Points(dustGeometry,new T.PointsMaterial({color:0x85d7ff,map:texture,size:.07,transparent:true,opacity:.43,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})));
 // A moving transition aperture links the spaces during each Z-axis dolly.
 const aperture=new T.Group();scene.add(aperture);
 const apRing=torus(aperture,1.0,.022,v(0,0,0),"#b9edff");
 apRing.material.transparent=true;apRing.material.opacity=0;apRing.material.depthWrite=false;
 const apRing2=ring(aperture,1.23,-.15,"#a4d4ff",.0,0,TAU*.82);
 const apGlow=atmosphere(aperture,"#5ccfff",texture,v(0,0,-.6),5.5,.0);
 const streakG=new T.BufferGeometry(),streaks=[];
 const sr=random(7281);
 for(let i=0;i<100;i++){const a=sr()*TAU,r=2.0+sr()*3.2,z=-sr()*3.5;streaks.push(Math.cos(a)*r,Math.sin(a)*r,z,Math.cos(a)*r,Math.sin(a)*r,z-.2-sr()*1.5);}
 streakG.setAttribute("position",new T.Float32BufferAttribute(streaks,3));
 const streakField=new T.LineSegments(streakG,new T.LineBasicMaterial({color:0xb8edff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));aperture.add(streakField);
 let p=0,cursor={x:0,y:0},raf=0,visible=false,disposed=false,ready=false,lastFrame=0,time=0,contextLost=false;
 const total=palette.length-1,accent=new T.Color(),nextAccent=new T.Color(),bg=new T.Color(),nextBg=new T.Color(),target=v(0,0,0);
 const lerp=T.MathUtils.lerp,soft=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 let renderW=0,renderH=0,renderDpr=0;
 const schedule=()=>{if(!disposed&&!contextLost&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(draw);};
 function draw(now){
   raf=0;if(disposed||contextLost||!visible||document.hidden)return;
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h){schedule();return;}
   const mobile=w<600;
   if(lastFrame&&now-lastFrame<(mobile?32:22)){schedule();return;}
   time+=lastFrame?Math.min(.06,(now-lastFrame)/1000):0;lastFrame=now;
   const compact=w<900,aspect=w/h,dpr=Math.min(window.devicePixelRatio||1,compact?1.05:1.45);
   if(!compact)postProcess();
   if(w!==renderW||h!==renderH||dpr!==renderDpr){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);if(composer){composer.setPixelRatio(Math.min(dpr,1.15));composer.setSize(w,h);}renderW=w;renderH=h;renderDpr=dpr;}
   // Move at a continuous pace in Z with eased acceleration and no hard cuts.
   // Change dolly, lens, vertical elevation, side and roll per authored shot.
   const step=clamp(p,0,1)*total,index=Math.min(total-1,Math.floor(step)),f=step-index,t=soft(f);
   const from=SHOTS[index],to=SHOTS[index+1],travel=index+t,zCenter=-travel*depth;
   const mix=k=>lerp(from[k],to[k],t),inTransit=Math.sin(Math.PI*f)**2;
   const lateral=compact?.48:1;
   const camX=mix("x")*lateral+cursor.x*.36+Math.sin(step*Math.PI)*.23;
   const camY=mix("y")*(compact?.73:1)+cursor.y*.20;
   camera.position.set(camX,camY,zCenter+mix("d")-inTransit*.65);
   camera.aspect=aspect;
   camera.fov=clamp(mix("fov")+(compact?5:0)+inTransit*7,35,57);
   camera.updateProjectionMatrix();
   target.set(mix("tx")*(compact?.10:1),mix("ty")-(compact?.62:.08),zCenter-.10);
   camera.lookAt(target);camera.rotateZ(mix("roll")*(compact?.38:1));
   const z=camera.position.z,active=Math.round(step);
   accent.set(palette[index]);nextAccent.set(palette[index+1]);accent.lerp(nextAccent,t);
   bg.set(from.bg);nextBg.set(to.bg);bg.lerp(nextBg,t);
   scene.background.copy(bg);scene.fog.color.copy(bg);scene.fog.density=mix("fog");
   front.color.copy(accent);front.intensity=31+inTransit*7;front.position.set(camX-1.7,camY+1.6,z-3.1);
   back.color.set(palette[Math.min(total,active+1)]);back.intensity=28;back.position.set(3.4,1.9,zCenter-3.7);
   const fit=clamp(aspect/.90,.54,1);
   // Brain is the entrance and the finale. Let the individual controls take
   // centre stage in between, instead of keeping a repetitive prop in view.
   const open=1-soft(step/.82),close=soft((step-(total-.85))/.85),overview=Math.max(open,close);
   neural.rig.visible=overview>.018;
   if(neural.rig.visible){
     const reveal=soft(overview),fade=clamp(overview*1.25,0,1);
     neural.rig.position.set((compact?0:.32)*reveal,.35+Math.sin(time*.66)*.045+(1-reveal)*.30,zCenter-.25-(1-reveal)*1.45);
     neural.rig.scale.setScalar((.32+mix("scale")*reveal)*fit);
     neural.brain.rotation.set(-.12+cursor.y*.23,.66+time*.075+step*.18+cursor.x*.55,.018);
     neural.cloud.scale.setScalar(1+(1-reveal)*1.30);
     brainMaterials.forEach((opacity,material)=>{material.opacity=opacity*fade;});
     neural.orbit.rotation.y=Math.sin(time*.23)*.19;neural.orbit.rotation.z=time*.032;
     neural.rings.forEach((g,i)=>{g.rotation.z=time*(i%2?.13:-.09)+i*.8;});
     neural.glowSprite.material.color.copy(accent);neural.glowSprite.material.opacity=(.17+.15*reveal)*fade;
     neural.plinth.visible=reveal>.52;
     neural.finalShield.visible=close>.50;
     neural.finalShield.scale.set(1.34,.86,1);
     neural.layerNodes.forEach(({n,cube,h},i)=>{
       const lit=close>.55||open>.75,selected=active===i+1,c=lit?palette[i+1]:"#467287";cube.material.color.set(c);h.material.color.set(c);h.material.opacity=(lit?.58:.15)*fade;
       n.scale.setScalar(selected?1.55+.10*Math.sin(time*3):1);cube.rotation.set(time*.35,time*.52,0);
       neural.layerLinks[i].material.opacity=(lit?.26:.05)*fade;
     });
     const pos=neural.pulseAttr.array,paths=neural.paths;
     for(let i=0;i<neural.pulseAttr.count;i++){const [a,b]=paths[(i*7+Math.floor(time*.24))%paths.length];const q=(time*(.21+(i%5)*.042)+i*.137)%1;pos[i*3]=lerp(a.x,b.x,q);pos[i*3+1]=lerp(a.y,b.y,q);pos[i*3+2]=lerp(a.z,b.z,q);}
     neural.pulseAttr.needsUpdate=true;
   }
   stations.forEach(({g,env,anim,model},i)=>{
     const dist=z-g.position.z,relative=Math.abs(step-i);
     g.visible=dist>-5.8&&dist<41&&relative<2.1;
     if(!g.visible)return;
     // Distinct backgrounds remain visible through the travel, so the change
     // is a camera transition through one space, not a series of image swaps.
     anim.forEach(a=>{if(a.travel)a.obj.position[a.axis]=a.base+Math.sin(time*a.rate)*a.travel;else a.obj.rotation[a.axis]=time*a.rate+i*.07;});
     if(!model)return;
     const presence=1-soft((relative-.24)/.76),retract=soft((dist-1.5)/2.8);
     model.g.visible=presence*retract>.012;
     model.g.position.set(compact?0:.36,.22+Math.sin(time*.84+i)*.055,g.visible?(1-presence)*-.75:0);
     model.g.scale.setScalar(Math.max(.02,SHOTS[i].scale*fit*(.22+.78*presence)*retract));
     model.g.rotation.set(-.045+Math.sin(time*.35+i)*.05,Math.sin(time*.31+i)*.12+(1-presence)*(i%2?.60:-.60),Math.sin(time*.39+i)*.012);
     model.motion.forEach(m=>{
       if(m.kind==="spin")m.obj.rotation.z=time*m.speed;
       if(m.kind==="travel")m.obj.position[m.axis]=lerp(m.from,m.to,.5+.5*Math.sin(time*m.speed*2));
       if(m.kind==="pulse")m.obj.scale.setScalar(.8+.24*Math.sin(time*2.4+m.phase));
     });
   });
   // Expanding apertures and subtle streaks, no white flashes or strobing.
   const passage=soft((inTransit-.10)/.60);
   aperture.visible=passage>.015;aperture.position.set(target.x,target.y,z-4.1);
   aperture.quaternion.copy(camera.quaternion);
   const pulse=1.35+inTransit*1.55;apRing.scale.setScalar(pulse);apRing.material.color.copy(accent);apRing.material.opacity=.34*passage;
   apRing2.scale.setScalar(pulse);apRing2.rotation.z=time*.21;apRing2.children[0].material.color.copy(accent);apRing2.children[0].material.opacity=.23*passage;
   apGlow.material.color.copy(accent);apGlow.material.opacity=.12*passage;streakField.material.color.copy(accent);streakField.material.opacity=.19*passage;
   if(!compact&&composer){try{composer.render();}catch(e){postDisabled=true;releasePost();renderer.render(scene,camera);}}else renderer.render(scene,camera);
   if(onProject){
     const show=overview>.83;
     const result=neural.layerNodes.map(({n})=>{if(!show)return{x:50,y:50,visible:false};const q=n.getWorldPosition(new T.Vector3()).project(camera);return {x:(q.x*.5+.5)*100,y:(.5-q.y*.5)*100,visible:q.z>-1&&q.z<1&&Math.abs(q.x)<.94&&Math.abs(q.y)<.82&&(compact?q.y>-.36:true)};});
     onProject(result);
   }
   if(!ready){ready=true;onReady?.();}
   schedule();
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;lastFrame=0;if(visible)schedule();else{cancelAnimationFrame(raf);raf=0;}},{rootMargin:"80px"});
 observer.observe(canvas);
 const resize=new ResizeObserver(schedule);resize.observe(canvas);
 const visibility=()=>{lastFrame=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();};
 const lost=e=>{e.preventDefault();contextLost=true;cancelAnimationFrame(raf);raf=0;onUnavailable?.();};
 const restored=()=>{contextLost=false;ready=false;lastFrame=0;renderW=0;releasePost();schedule();};
 document.addEventListener("visibilitychange",visibility);canvas.addEventListener("webglcontextlost",lost);canvas.addEventListener("webglcontextrestored",restored);
 return {update(progress,point){p=progress;cursor={...point};schedule();},dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();document.removeEventListener("visibilitychange",visibility);canvas.removeEventListener("webglcontextlost",lost);canvas.removeEventListener("webglcontextrestored",restored);const materials=new Set(),geometries=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());texture.dispose();releasePost();renderer.dispose();}};
}
