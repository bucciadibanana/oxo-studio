import * as T from "three";
import { addCortexRelief, createMatteoObservatory } from "./matteoObservatory.js";
import { createCortexSpectrum } from "./matteoCortexSpectrum.js";
import { finishCortex, createNeuralTransfer } from "./matteoNeuralMatter.js";
import { createMatteoBrainIntro } from "./matteoBrainIntro.js";
import { createMatteoShaderTunnel, shaftCenter, SHAFT_LENGTH } from "./matteoShaderTunnel.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const depth=18,TAU=Math.PI*2;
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
 const colorA=new T.Color("#85bdce"),colorB=new T.Color("#a8b8ce");
 if(mri){
   const mat=new T.MeshPhysicalMaterial({vertexColors:true,color:0xffffff,emissive:0x0b4162,emissiveIntensity:.42,metalness:.18,roughness:.36,clearcoat:.65,clearcoatRoughness:.32,transparent:true,opacity:.73,depthWrite:true,side:T.DoubleSide});
   const mesh=new T.Mesh(mri,mat);mesh.renderOrder=2;brain.add(mesh);
   const sampled=sampledSurface(mri,22000,rng);
   for(let i=0;i<sampled.length;i++){
     const p=sampled[i];points.push(...p.toArray());const c=colorA.clone().lerp(colorB,clamp(.5+p.x*.45,0,1)).multiplyScalar(.85+.3*rng());colors.push(c.r,c.g,c.b);
     if(i%110===0)nodes.push({p:p.clone(),side:p.x<0?-1:1});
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
 const cloud=new T.Points(cloudG,new T.PointsMaterial({vertexColors:true,size:.017,map:texture,transparent:true,opacity:.92,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));cloud.renderOrder=5;brain.add(cloud);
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

// Isolated brain study and one continuous vertical camera descent.
const soft=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},lerp=T.MathUtils.lerp;
function material(color,metalness=.7,roughness=.28,extra={}){
 return new T.MeshStandardMaterial({color,metalness,roughness,...extra});
}
function mesh(g,geometry,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const obj=new T.Mesh(geometry,mat);obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);g.add(obj);return obj;
}
function bevel(g,w,h,d,r,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 return mesh(g,new RoundedBoxGeometry(w,h,d,3,Math.min(r,w*.45,h*.45,d*.45)),mat,x,y,z,rx,ry,rz);
}
function instance(g,geo,mat,items){
 const o=new T.Object3D(),m=new T.InstancedMesh(geo,mat,items.length);
 items.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(q[3]||0,q[4]||0,q[5]||0);o.scale.set(q[6]??1,q[7]??1,q[8]??1);o.updateMatrix();m.setMatrixAt(i,o.matrix);});
 m.computeBoundingSphere();g.add(m);return m;
}
function lathe(g,profile,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 return mesh(g,new T.LatheGeometry(profile.map(p=>new T.Vector2(p[0],p[1])),96),mat,x,y,z,rx,ry,rz);
}
function cylinderZ(g,r,h,mat,x,y,z){return mesh(g,new T.CylinderGeometry(r,r,h,64),mat,x,y,z,Math.PI/2);}
function trim(g,r,t,mat,x=0,y=0,z=0,rx=0){return mesh(g,new T.TorusGeometry(r,t,12,100),mat,x,y,z,rx);}
function buildPalette(accent){
 return {
   steel:material(0x53616b,.94,.24),dark:material(0x171e27,.83,.31),black:material(0x080c12,.42,.32),
   satin:material(0x999fa3,.88,.36),silver:material(0xc0c8ce,.92,.21),gold:material(0xad8151,.90,.30),
   glass:new T.MeshPhysicalMaterial({color:0x9bd6dc,metalness:.08,roughness:.13,transparent:true,opacity:.20,depthWrite:false,clearcoat:1,side:T.DoubleSide}),
   light:material(accent,.15,.25,{emissive:accent,emissiveIntensity:1.65}),
   dim:material(accent,.52,.33,{emissive:accent,emissiveIntensity:.25}),
   paper:material(0xc5c6bd,.02,.78),ink:material(0x303e46,.08,.56)
 };
}
export async function mountMatteoSecurityScene(canvas,{onReady,onUnavailable,onModel}={}){
 let mri=null;try{mri=await loadMRI();addCortexRelief(mri);}catch(e){console.warn("OXO MRI model fallback:",e.message);}onModel?.(mri?"mri":"procedural");
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:"high-performance"});
 renderer.localClippingEnabled=true;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
 const scene=new T.Scene();scene.background=new T.Color("#0a121b");scene.fog=new T.FogExp2("#0a121b",.025);
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();const env=pmrem.fromScene(room,.06);
 scene.environment=env.texture;scene.environmentIntensity=.71;room.dispose();pmrem.dispose();
 const camera=new T.PerspectiveCamera(40,1,.075,160);
 let composer=null,bloom=null,renderPass=null,outputPass=null,postDisabled=false;
 const releasePost=()=>{bloom?.dispose();renderPass?.dispose?.();outputPass?.dispose?.();composer?.dispose();composer=null;bloom=null;renderPass=null;outputPass=null;};
 const postProcess=()=>{if(composer||postDisabled)return;try{composer=new EffectComposer(renderer);renderPass=new RenderPass(scene,camera);bloom=new UnrealBloomPass(new T.Vector2(1,1),.15,.42,1.02);outputPass=new OutputPass();composer.addPass(renderPass);composer.addPass(bloom);composer.addPass(outputPass);}catch(e){postDisabled=true;releasePost();}};
 const hemi=new T.HemisphereLight(0xa6c9eb,0x14162c,.45);scene.add(hemi);
 const key=new T.DirectionalLight(0xd6e8ff,2.45),rim=new T.DirectionalLight(0x548dd8,2.5),fill=new T.PointLight(0xb8dbfc,8,16,2);
 const violet=new T.PointLight(0x98b5ce,8,12,2);violet.position.set(3.2,.25,-2.3);scene.add(violet);
 const under=new T.PointLight(0x91cfff,9,9,2);under.position.set(.1,-2.7,.3);scene.add(under);
 const aheadLight=new T.PointLight(0x9fcad9,0,22,2);
 scene.add(key,key.target,rim,rim.target,fill,aheadLight);
 const texture=haloTexture(),neural=brainRig(scene,texture,mri);
 const observatory=createMatteoObservatory(scene);
 neural.orbit.visible=false;neural.plinth.visible=false;neural.finalShield.visible=false;neural.glowSprite.material.opacity=.06;
 const brainMaterials=new Map(),brainSurfaceMaterials=new Set();
 const cortexUniforms={time:{value:0},energy:{value:0},scan:{value:-2},mode:{value:0},dissolve:{value:0},assembly:{value:0}};
 if(mri)mri.computeBoundingBox();
 const anatomicalBottom=mri?.boundingBox?.min.y??-1.12;
 neural.brain.traverse(o=>{if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats)if(m.transparent){
   if(o.isMesh&&mri&&o.geometry===mri){m.opacity=1;finishCortex(m,cortexUniforms);}
   else if(o.isPoints){m.opacity*=.32;}
   else {m.opacity*=.48;}
   if(o.isMesh){brainSurfaceMaterials.add(m);}
   brainMaterials.set(m,m.opacity);
 }}});
 const introCloud=createMatteoBrainIntro(neural.brain,neural.cloud);
 const spectrum=createCortexSpectrum(neural.brain,neural.cloud,mri,neural.paths);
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
   const digital=clamp(shotB*.76+shotC*.47,0,1);
   const spread=clamp(shotC*.26+soft((progress-.25)/.105)*(1-soft((progress-.37)/.14)),0,1);
   const scanY=lerp(-1.48,1.48,soft((sequence-.365)/.31));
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
   key.intensity=2.45*(.08+.92*soft((intro-.20)/.72))*(1-underground*.93);
   rim.position.set(3.4,1.6,-4.2);rim.target.position.set(0,brainY,0);rim.color.set("#78b9ff");rim.intensity=2.5*(.45+.55*opening)*(1-underground*.94);
   fill.position.set(cx+.65,cy+.65,cz-.15);fill.intensity=lerp(4.5,24,underground);fill.color.set("#bcd9ee");
   violet.intensity=(6+3*shotB)*opening*(1-underground);under.intensity=(8+4*shotC)*opening*(1-underground);
   const lightAt=shaftCenter(Math.min(SHAFT_LENGTH-1,travel+7.5));aheadLight.position.copy(lightAt);aheadLight.intensity=28*underground*(.90+.10*Math.sin(time*.40));
   cortexUniforms.time.value=time;cortexUniforms.energy.value=opening*(.82+.34*shotA+.46*shotC);
   cortexUniforms.scan.value=scanY;cortexUniforms.mode.value=digital;
   // The same stationary shaft is already visible through the room opening.
   const shaftReveal=soft((progress-.23)/.17)*soft((intro-.36)/.64);
   tubeGroup.visible=shaftReveal>.002;tubeGroup.position.y=0;
   tunnel.update(time,Math.max(0,travel),shaftReveal,dpr);
   const departure=1-soft((progress-.285)/.235);
   neural.rig.visible=departure>.008;
   if(neural.rig.visible||(progress>.22&&progress<.57)){
     neural.rig.position.set(0,brainY+Math.sin(time*.40)*.012,0);
     neural.rig.scale.setScalar(brainScale);
     // The slow rotation is primarily the camera's orbit, not a floating UI prop.
     neural.brain.rotation.set(-.035,1.12+Math.sin(time*.16)*.075+cursor.x*.08*pointerStrength,0);
     neural.cloud.scale.setScalar(1.005+spread*.035);
     const shell=soft((intro-.09)/.36),network=soft((intro-.55)/.43);
     neural.brain.updateWorldMatrix(true,false);
     cortexUniforms.assembly.value=soft((intro-.06)/.88);
     cortexUniforms.dissolve.value=1-departure;
     brainMaterials.forEach((opacity,material)=>{
       const surface=brainSurfaceMaterials.has(material);
       const alpha=surface?(mri?Math.min(1,shell*1.5)*(1-.43*digital):shell*departure*(1-.43*digital)):network*departure*(.20+.80*digital);
       material.opacity=opacity*alpha;if(surface)material.depthWrite=alpha>.70;
     });
     spectrum.update(time,scanY,digital,spread,network*departure*(.13+.87*Math.max(digital,spread)),dpr);
     neural.glowSprite.material.opacity=.006*opening*departure;
     introCloud.update(intro,dpr);
     const pos=neural.pulseAttr.array,paths=neural.paths;
     if(paths.length)for(let i=0;i<neural.pulseAttr.count;i++){const [a,b]=paths[(i*7+Math.floor(time*.24))%paths.length];const q=(time*(.17+(i%5)*.042)+i*.137)%1;pos[i*3]=lerp(a.x,b.x,q);pos[i*3+1]=lerp(a.y,b.y,q);pos[i*3+2]=lerp(a.z,b.z,q);}
     neural.pulseAttr.needsUpdate=true;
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
 return {update(progress,point,introProgress=1){p=progress;intro=clamp(introProgress,0,1);cursor={...point};schedule();},dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();document.removeEventListener("visibilitychange",visibility);canvas.removeEventListener("webglcontextlost",lost);canvas.removeEventListener("webglcontextrestored",restored);const materials=new Set(),geometries=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());texture.dispose();observatory.dispose();tunnel.dispose?.();env.dispose();releasePost();renderer.dispose();}};
}
