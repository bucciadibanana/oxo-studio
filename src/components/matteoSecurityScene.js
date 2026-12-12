import * as T from "three";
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

// OXO / SECURITY — industrial design, studio lighting and a continuous dolly.
// All parts below are actual beveled meshes; the MRI surface retains its source license.
const SHOTS=[
 {x:1.55,y:1.30,d:8.9,tx:-.20,ty:.05,fov:39,bg:"#0a121b",scale:1.5},
 {x:-2.7,y:1.45,d:8.5,tx:-.45,ty:.0,fov:42,bg:"#121923",scale:1.0},
 {x:2.2,y:3.05,d:7.8,tx:-.30,ty:.05,fov:40,bg:"#0c2020",scale:1.0},
 {x:2.5,y:2.9,d:8.2,tx:-.4,ty:.03,fov:39,bg:"#1c1725",scale:1.0},
 {x:-3.15,y:1.45,d:9.6,tx:-.35,ty:.12,fov:42,bg:"#0e1a2a",scale:1.0},
 {x:1.1,y:1.55,d:9.3,tx:-.18,ty:.14,fov:40,bg:"#09141d",scale:1.6}
];
const END=5,TRAVEL=.82,soft=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},lerp=T.MathUtils.lerp;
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
function floor(g,m,r=5.1){
 bevel(g,r*2,.24,10.6,.08,m.dark,0,-2.16,-.8);
 const lines=[];for(let i=-4;i<=4;i++)lines.push([i*1.17,-2.025,-.8,0,0,0,.013,.012,10.45]);
 for(let i=-4;i<=4;i++)lines.push([0,-2.023,i*1.17-.8,0,0,0,10.05,.012,.013]);
 instance(g,new T.BoxGeometry(1,1,1),m.steel,lines);
}
function lightPanel(g,m,x,y,z,w=2,h=3,ry=0){
 const o=new T.Group();g.add(o);o.position.set(x,y,z);o.rotation.y=ry;
 bevel(o,w+.20,h+.20,.17,.07,m.black);bevel(o,w,h,.025,.012,m.light,0,0,.10);
 return o;
}
function portalRoom(g,m){
 floor(g,m,5);
 for(const side of [-1,1]){
  bevel(g,.48,5.1,8.5,.1,m.dark,side*4.85,.35,-1.2);
  for(let i=0;i<5;i++){
   bevel(g,.25,4.5,.40,.04,m.steel,side*4.4,.15,2.4-i*1.4);
   bevel(g,.045,4.20,.04,.01,m.dim,side*4.22,.15,2.63-i*1.4);
  }
  lightPanel(g,m,side*3.9,2.1,-3.3,1.1,2.2,side*-Math.PI/6);
 }
 bevel(g,9.3,.28,.8,.08,m.steel,0,3.8,-3.4);
}
function cleanRoom(g,m){
 floor(g,m,5.2);
 for(const side of [-1,1]){
  bevel(g,.22,4.6,7.8,.05,m.steel,side*4.8,.25,-1.4);
  lightPanel(g,m,side*4.60,.55,-1.4,4.6,2.4,side*-Math.PI/2);
  for(let i=0;i<5;i++)bevel(g,.075,.09,7.4,.018,m.dark,side*4.42,-1.50+i*.84,-1.4);
 }
 bevel(g,8.7,.16,2.8,.06,m.steel,0,3.5,-1.5);
 bevel(g,7.7,.028,1.8,.012,m.light,0,3.39,-1.5);
}
function serverRoom(g,m){
 floor(g,m,5.7);
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const rack=new T.Group();g.add(rack);rack.position.set(side*4.25,-.10,2.7-i*1.7);rack.rotation.y=side*-Math.PI/2;
  bevel(rack,1.43,3.72,1.10,.06,m.black);
  const rows=[];for(let j=0;j<13;j++)rows.push([0,-1.57+j*.242,.57,0,0,0,1.27,.20,.09]);
  instance(rack,new RoundedBoxGeometry(1,1,1,2,.08),m.dark,rows);
  const leds=[];for(let j=0;j<13;j++)leds.push([.49,-1.57+j*.242,.64,0,0,0,.072,.026,.018]);
  instance(rack,new T.BoxGeometry(1,1,1),m.dim,leds);
 }
 for(const x of [-3.9,3.9]){
  bevel(g,.22,.21,11,.055,m.steel,x,3.22,-1.2);bevel(g,.075,.035,10.5,.016,m.light,x,3.085,-1.2);
 }
}
function coreRoom(g,m,isExit){
 if(!isExit)floor(g,m,5.0);
 // A solid cylindrical chamber with a real hole in the final platform.
 if(isExit){
  lathe(g,[[2.08,-2.23],[4.92,-2.23],[5.02,-2.13],[5.02,-1.99],[4.92,-1.91],[2.25,-1.91],[2.08,-2.02],[2.08,-2.23]],m.steel);
  trim(g,2.20,.046,m.light,0,-1.96,0,Math.PI/2);
 }else{
  lathe(g,[[0,-2.04],[2.0,-2.04],[2.10,-1.96],[2.10,-1.75],[1.97,-1.65],[0,-1.65]],m.dark);
  trim(g,1.99,.034,m.dim,0,-1.67,0,Math.PI/2);
 }
 const ribs=[];for(let i=0;i<10;i++){const a=i*TAU/10;const x=4.8*Math.cos(a),z=4.8*Math.sin(a);ribs.push([x,.58,z,0,-a,0,.46,5.3,.54]);}
 instance(g,new RoundedBoxGeometry(1,1,1,2,.10),m.dark,ribs);
 for(let i=0;i<5;i++){const a=i*TAU/5+.42;lightPanel(g,m,4.6*Math.cos(a),2.2,4.6*Math.sin(a),.34,2.4,Math.PI/2-a);}
 const ringMat=m.steel;
 trim(g,4.65,.10,ringMat,0,3.25,0,Math.PI/2);
 trim(g,4.40,.035,m.dim,0,3.04,0,Math.PI/2);
}
// Identity and organization access: a tangible machined vault, three data cartridges.
function vaultModel(parent,m){
 const model=new T.Group();parent.add(model);model.position.y=.12;
 bevel(model,3.40,3.15,1.20,.22,m.dark);
 bevel(model,3.10,2.86,.24,.14,m.steel,0,0,.65);
 bevel(model,2.82,2.60,.10,.10,m.black,0,0,.81);
 const door=new T.Group();model.add(door);door.position.z=.86;
 cylinderZ(door,1.16,.22,m.satin,0,0,0);
 cylinderZ(door,1.06,.20,m.dark,0,0,.12);
 trim(door,1.10,.048,m.silver,0,0,.245);
 trim(door,.94,.024,m.dim,0,0,.25);
 const bolts=[];for(let i=0;i<16;i++){const a=i*TAU/16;bolts.push([Math.cos(a)*1.04,Math.sin(a)*1.04,.245,Math.PI/2,0,a,.075,.075,.075]);}
 instance(door,new T.CylinderGeometry(1,1,1,6),m.gold,bolts);
 const wheel=new T.Group();door.add(wheel);wheel.position.z=.29;
 trim(wheel,.55,.09,m.steel);
 cylinderZ(wheel,.23,.17,m.silver,0,0,0);
 const spokes=[];for(let i=0;i<5;i++){const a=i*TAU/5;spokes.push([Math.sin(a)*.37,Math.cos(a)*.37,0,0,0,-a,.12,.46,.10]);}
 instance(wheel,new RoundedBoxGeometry(1,1,1,2,.11),m.steel,spokes);
 cylinderZ(wheel,.12,.11,m.gold,0,0,.13);
 for(const side of [-1,1])for(const y of [-.90,.90])bevel(model,.26,.44,.28,.06,m.silver,side*1.47,y,.70);
 // Three isolated organization storage modules built into the side of the safe.
 for(let i=0;i<3;i++){const cartridge=new T.Group();model.add(cartridge);cartridge.position.set(1.95,-.91+i*.91,-.16);bevel(cartridge,.68,.78,1.02,.08,m.steel);bevel(cartridge,.57,.60,.075,.04,m.black,0,0,.55);bevel(cartridge,.36,.065,.028,.012,m.light,0,.16,.60);bevel(cartridge,.34,.08,.03,.02,m.satin,0,-.17,.60);}
 return {model,animate:(t,p)=>{wheel.rotation.z=t*.18;door.position.z=.86+.19*Math.sin(Math.PI*p);}};
}
// Scanner: chassis, precision rails, document, moving optical head and glass.
function scannerModel(parent,m){
 const model=new T.Group();parent.add(model);model.position.y=-.12;
 bevel(model,3.65,.53,2.65,.18,m.dark,0,-.90,0);
 bevel(model,3.40,.12,2.36,.06,m.steel,0,-.58,0);
 bevel(model,2.65,.035,1.84,.012,m.paper,0,-.49,0);
 const ink=[];for(let i=0;i<13;i++){const width=i===0?1.54:1.85-(i%4)*.18;ink.push([-.13,-.467,-.71+i*.113,0,0,0,width,.006,i===0?.045:.018]);}
 instance(model,new T.BoxGeometry(1,1,1),m.ink,ink);
 const pane=bevel(model,2.92,.025,2.08,.009,m.glass,0,-.39,0);pane.renderOrder=3;
 for(const x of [-1.52,1.52]){
  bevel(model,.24,.16,2.30,.04,m.silver,x,-.36,0);
  bevel(model,.035,.038,2.06,.012,m.dim,x,-.25,0);
  for(const z of [-1.02,1.02])bevel(model,.25,.74,.25,.04,m.dark,x,.02,z);
 }
 const bridge=new T.Group();model.add(bridge);bridge.position.y=.31;
 bevel(bridge,3.29,.34,.46,.09,m.steel);bevel(bridge,2.80,.12,.36,.035,m.black,0,-.23,0);
 bevel(bridge,2.73,.035,.07,.012,m.light,0,-.30,0);
 for(const x of [-1.53,1.53])bevel(bridge,.31,.52,.44,.05,m.dark,x,-.27,0);
 for(let i=0;i<12;i++)bevel(model,.07,.025,.10,.012,m.dim,-1.48+i*.13,-.60,1.35);
 bevel(model,.65,.14,.08,.04,m.black,1.07,-.60,1.35);
 bevel(model,.39,.035,.04,.01,m.dim,1.07,-.57,1.40);
 return {model,animate:(t,p)=>{bridge.position.z=.84*Math.sin(t*.85);}};
}
// Processor and gateway: ceramic package, exposed silicon, copper traces, pins.
function processorModel(parent,m){
 const model=new T.Group();parent.add(model);model.rotation.x=.16;
 const substrate=material(0x163c3a,.38,.43);
 bevel(model,3.56,.18,2.95,.08,substrate,0,-.62,0);
 bevel(model,2.26,.24,1.94,.075,m.black,0,-.35,0);
 bevel(model,1.92,.055,1.60,.025,m.gold,0,-.19,0);
 const chip=new T.Group();model.add(chip);chip.position.y=-.12;
 bevel(chip,1.79,.16,1.46,.06,m.steel);
 const dieMat=new T.MeshPhysicalMaterial({color:0x5d84a0,metalness:.83,roughness:.19,clearcoat:1,iridescence:.55,iridescenceIOR:1.35});
 bevel(chip,1.40,.05,1.08,.02,dieMat,0,.10,0);
 const cells=[];for(let i=0;i<10;i++)for(let j=0;j<8;j++)cells.push([-.58+i*.128,.132,-.43+j*.122,0,0,0,.10,.012,.096]);
 instance(chip,new T.BoxGeometry(1,1,1),m.dim,cells);
 const pins=[];for(let i=0;i<18;i++){const x=-1.04+i*.122;for(const z of [-1.12,1.12])pins.push([x,-.45,z,0,0,0,.058,.07,.38]);}
 for(let i=0;i<14;i++){const z=-.82+i*.126;for(const x of [-1.31,1.31])pins.push([x,-.45,z,0,0,0,.37,.07,.058]);}
 instance(model,new RoundedBoxGeometry(1,1,1,2,.06),m.gold,pins);
 const traces=[];for(let i=0;i<17;i++){const x=-1.47+i*.18;for(const z of [-1.27,1.27])traces.push([x,-.518,z,0,0,0,.026,.006,.31]);}
 for(let i=0;i<15;i++){const z=-1.23+i*.176;for(const x of [-1.50,1.50])traces.push([x,-.518,z,0,0,0,.32,.006,.027]);}
 instance(model,new T.BoxGeometry(1,1,1),m.gold,traces);
 for(const x of [-1.56,1.56])for(const z of [-1.20,1.20]){mesh(model,new T.CylinderGeometry(.11,.11,.08,16),m.silver,x,-.49,z);}
 const cap=new T.Group();model.add(cap);bevel(cap,2.08,.22,1.82,.095,m.satin);
 for(let i=0;i<9;i++)bevel(cap,1.74,.07,.07,.02,m.steel,0,.13,-.66+i*.165);
 return {model,animate:(t,p)=>{cap.position.set(.10*Math.sin(t*.40),.94+.14*Math.sin(t*.68),0);chip.position.y=-.12+.09*Math.sin(t*.68);}};
}
// Server assembly: racks, brushed faceplates, vents, fans, cables, patch ports.
function infrastructureModel(parent,m){
 const model=new T.Group();parent.add(model);model.position.y=.10;
 const fans=[];
 for(let n=0;n<3;n++){
   const rack=new T.Group();model.add(rack);rack.position.set((n-1)*1.22,0,-Math.abs(n-1)*.36);
   bevel(rack,1.08,3.14,1.33,.10,m.dark);
   for(const x of [-.49,.49])bevel(rack,.09,2.94,.08,.024,m.satin,x,0,.70);
   for(let j=0;j<7;j++){
     const y=-1.14+j*.38;
     bevel(rack,.86,.31,.14,.035,m.steel,0,y,.72);
     bevel(rack,.70,.19,.035,.015,m.black,0,y,.805);
     const holes=[];for(let k=0;k<8;k++)holes.push([-.29+k*.062,y,.834,0,0,0,.038,.12,.015]);
     instance(rack,new T.BoxGeometry(1,1,1),m.dark,holes);
     bevel(rack,.065,.035,.024,.01,m.light,.34,y,.847);
   }
   for(const x of [-.25,.25]){
      const fan=new T.Group();rack.add(fan);fan.position.set(x,1.35,.72);
      cylinderZ(fan,.18,.07,m.black,0,0,0);
      trim(fan,.17,.023,m.satin,0,0,.05);
      const rotor=new T.Group();fan.add(rotor);rotor.position.z=.062;
      for(let j=0;j<5;j++){const a=j*TAU/5;bevel(rotor,.074,.12,.025,.012,m.steel,Math.sin(a)*.09,Math.cos(a)*.09,0,0,0,-a-.25);}
      cylinderZ(rotor,.043,.045,m.silver,0,0,.02);fans.push(rotor);
   }
 }
 const cables=[];for(let i=0;i<4;i++){const x=(i-1.5)*.17;const curve=new T.CatmullRomCurve3([v(-1.22+x,-1.32,-.64),v(-1.22+x,-1.62,-.82),v(x,-1.85,-.90),v(1.22+x,-1.52,-.72),v(1.22+x,-1.32,-.62)]);mesh(model,new T.TubeGeometry(curve,48,.036,10,false),i%2?m.gold:m.dim);}
 return {model,animate:(t,p)=>{fans.forEach((f,i)=>{f.rotation.z=t*(i%2?-.72:.72)+i;});}};
}
function shaft(parent,m){
 const g=new T.Group();parent.add(g);
 const inner=material(0x161f2a,.76,.32,{side:T.BackSide});
 mesh(g,new T.CylinderGeometry(2.10,2.10,36,96,1,true),inner,0,-19.9,0);
 const ribs=[],strips=[];
 for(let i=0;i<22;i++){
   const y=-2.38-i*1.55;
   trim(g,2.06,.057,m.silver,0,y,0,Math.PI/2);
   if(i%3===0)trim(g,2.015,.026,m.dim,0,y-.18,0,Math.PI/2);
   for(let j=0;j<8;j++){const a=j*TAU/8;const x=Math.cos(a)*2.02,z=Math.sin(a)*2.02;ribs.push([x,y-.77,z,0,-a,0,.11,1.36,.14]);if(j%2===0)strips.push([x*.978,y-.77,z*.978,0,-a,0,.045,.94,.032]);}
 }
 instance(g,new RoundedBoxGeometry(1,1,1,2,.065),m.dark,ribs);
 instance(g,new T.BoxGeometry(1,1,1),m.light,strips);
 mesh(g,new T.CircleGeometry(2.10,64),material(0x020407,0,.95),0,-37.8,0,-Math.PI/2);
 return g;
}
function station(parent,i,color){
 const g=new T.Group();g.position.z=-i*depth;parent.add(g);const m=buildPalette(color);
 let obj=null;
 if(i===0||i===END)coreRoom(g,m,i===END);
 else if(i===1){portalRoom(g,m);obj=vaultModel(g,m);}
 else if(i===2){cleanRoom(g,m);obj=scannerModel(g,m);}
 else if(i===3){cleanRoom(g,m);obj=processorModel(g,m);}
 else if(i===4){serverRoom(g,m);obj=infrastructureModel(g,m);}
 if(i===END)shaft(g,m);
 return {g,obj,m};
}
export async function mountMatteoSecurityScene(canvas,{palette,onReady,onUnavailable,onModel}={}){
 let mri=null;try{mri=await loadMRI();}catch(e){console.warn("OXO MRI model fallback:",e.message);}onModel?.(mri?"mri":"procedural");
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:"high-performance"});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
 const scene=new T.Scene();scene.background=new T.Color("#0a121b");scene.fog=new T.FogExp2("#0a121b",.025);
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();const env=pmrem.fromScene(room,.06);
 scene.environment=env.texture;scene.environmentIntensity=.82;room.dispose();pmrem.dispose();
 const camera=new T.PerspectiveCamera(40,1,.075,160);
 let composer=null,bloom=null,renderPass=null,outputPass=null,postDisabled=false;
 const releasePost=()=>{bloom?.dispose();renderPass?.dispose?.();outputPass?.dispose?.();composer?.dispose();composer=null;bloom=null;renderPass=null;outputPass=null;};
 const postProcess=()=>{if(composer||postDisabled)return;try{composer=new EffectComposer(renderer);renderPass=new RenderPass(scene,camera);bloom=new UnrealBloomPass(new T.Vector2(1,1),.24,.40,.88);outputPass=new OutputPass();composer.addPass(renderPass);composer.addPass(bloom);composer.addPass(outputPass);}catch(e){postDisabled=true;releasePost();}};
 scene.add(new T.HemisphereLight(0xc5dbec,0x211c28,1.25));
 const key=new T.DirectionalLight(0xe4efff,2.4),rim=new T.DirectionalLight(0x77cde8,2.6),fill=new T.PointLight(0xffffff,20,20,2);
 scene.add(key,key.target,rim,rim.target,fill);
 const texture=haloTexture(),neural=brainRig(scene,texture,mri);
 neural.orbit.visible=false;neural.plinth.visible=false;neural.finalShield.visible=false;neural.glowSprite.material.opacity=.06;
 const brainMaterials=new Map();
 neural.brain.traverse(o=>{if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats)if(m.transparent){if(o.isMesh&&mri&&o.geometry===mri){m.opacity=.94;m.roughness=.31;m.metalness=.31;m.emissiveIntensity=.20;}else if(o.isPoints){m.opacity*=.57;}brainMaterials.set(m,m.opacity);}}});
 const world=new T.Group();scene.add(world);
 const stations=palette.map((color,i)=>station(world,i,color));
 const finalZ=-END*depth;
 const rng=random(9145),dust=[];for(let i=0;i<750;i++)dust.push((rng()-.5)*8,(rng()-.5)*5.5+1,7-rng()*110);
 const dustG=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(dust,3));
 const dustObj=new T.Points(dustG,new T.PointsMaterial({color:0x85d7ff,map:texture,size:.043,transparent:true,opacity:.20,depthWrite:false,blending:T.AdditiveBlending}));scene.add(dustObj);
 let p=0,cursor={x:0,y:0},raf=0,visible=false,disposed=false,ready=false,lastFrame=0,time=0,contextLost=false;
 const accent=new T.Color(),nextAccent=new T.Color(),bg=new T.Color(),nextBg=new T.Color(),target=v(0,0,0);
 let renderW=0,renderH=0,renderDpr=0;
 const schedule=()=>{if(!disposed&&!contextLost&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(draw);};
 function draw(now){
   raf=0;if(disposed||contextLost||!visible||document.hidden)return;
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h){schedule();return;}
   const compact=w<900,aspect=w/h,dpr=Math.min(window.devicePixelRatio||1,compact?1.05:1.45);
   if(lastFrame&&now-lastFrame<(compact?32:22)){schedule();return;}
   time+=lastFrame?Math.min(.06,(now-lastFrame)/1000):0;lastFrame=now;
   if(!compact)postProcess();
   if(w!==renderW||h!==renderH||dpr!==renderDpr){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);if(composer){composer.setPixelRatio(Math.min(dpr,1.15));composer.setSize(w,h);}renderW=w;renderH=h;renderDpr=dpr;}
   const step=clamp(p/TRAVEL,0,1)*END,index=Math.min(END-1,Math.floor(step)),f=step-index,t=soft(f);
   const from=SHOTS[index],to=SHOTS[index+1],travel=index+t,zCenter=-travel*depth;
   const mix=k=>lerp(from[k],to[k],t),inTransit=Math.sin(Math.PI*f)**2;
   const descend=clamp((p-TRAVEL)/(1-TRAVEL),0,1),fit=clamp(aspect/.95,.55,1);
   const lateral=compact?.55:1;
   let cx=mix("x")*lateral+cursor.x*.28,cy=mix("y")*(compact?.75:1)+cursor.y*.16,cz=zCenter+mix("d")-inTransit*.70;
   target.set(mix("tx")*(compact?.12:1),mix("ty")-(compact?.48:.03),zCenter);
   camera.up.set(0,1,0);
   let lens=mix("fov")+(compact?5:0)+inTransit*4;
   if(descend>0){
     // Approach the actual opening, tilt down and then descend INSIDE the
     // open-ended cylindrical mesh, rather than faking a transition in CSS.
     const approach=soft(descend/.40),drop=soft((descend-.40)/.60);
     cx=lerp(cx,0,approach);cy=lerp(cy,2.9,approach);cz=lerp(cz,finalZ+.14,approach);
     cy=lerp(cy,-35.0,drop);cz=lerp(cz,finalZ,drop);
     target.set(lerp(target.x,0,approach),lerp(target.y,cy-7,approach),lerp(target.z,finalZ-.10,approach));
     camera.up.set(0,Math.cos(approach*Math.PI/2),-Math.sin(approach*Math.PI/2));
     lens=lerp(lens,62,approach)-6*drop;
   }
   camera.position.set(cx,cy,cz);camera.aspect=aspect;camera.fov=clamp(lens,36,65);camera.updateProjectionMatrix();camera.lookAt(target);
   const active=Math.round(step);
   accent.set(palette[index]);nextAccent.set(palette[index+1]);accent.lerp(nextAccent,t);
   bg.set(from.bg);nextBg.set(to.bg);bg.lerp(nextBg,t);
   if(descend>0)bg.lerp(new T.Color("#05090e"),soft(descend));
   scene.background.copy(bg);scene.fog.color.copy(bg);scene.fog.density=.024+.018*descend;
   key.position.set(cx-3.1,cy+4.0,cz+1.6);key.target.position.copy(target);
   rim.position.set(3.0,2.4,zCenter-3.6);rim.target.position.set(0,0,zCenter);rim.color.copy(accent);
   fill.position.set(cx,cy+.3,cz-.7);fill.intensity=18+12*descend;fill.color.set(descend>.4?"#b6d5e0":"#ffffff");
   const entrance=1-soft(step/.82),final=soft((step-(END-.84))/.84),overview=Math.max(entrance,final),departure=1-soft(descend/.36);
   neural.rig.visible=overview*departure>.02;
   if(neural.rig.visible){
     const reveal=soft(overview),fade=clamp(overview*1.3,0,1)*departure;
     neural.rig.position.set((compact?0:.18)*reveal,.35+(1-departure)*2.8+Math.sin(time*.58)*.04,zCenter-.22-(1-departure)*1.5);
     neural.rig.scale.setScalar((.35+mix("scale")*reveal)*fit*(.48+.52*departure));
     neural.brain.rotation.set(-.10+cursor.y*.15,.72+Math.sin(time*.26)*.22+step*.11+cursor.x*.36,0);
     neural.cloud.scale.setScalar(1+(1-reveal)*.7);
     brainMaterials.forEach((opacity,material)=>{material.opacity=opacity*fade;});
     const pos=neural.pulseAttr.array,paths=neural.paths;
     if(paths.length)for(let i=0;i<neural.pulseAttr.count;i++){const [a,b]=paths[(i*7+Math.floor(time*.24))%paths.length];const q=(time*(.17+(i%5)*.042)+i*.137)%1;pos[i*3]=lerp(a.x,b.x,q);pos[i*3+1]=lerp(a.y,b.y,q);pos[i*3+2]=lerp(a.z,b.z,q);}
     neural.pulseAttr.needsUpdate=true;
   }
   stations.forEach(({g,obj},i)=>{
     const dist=cz-g.position.z,relative=Math.abs(step-i);
     g.visible=descend>0?i===END:dist>-7.8&&dist<40&&relative<1.8;
     if(!g.visible||!obj)return;
     const presence=1-soft((relative-.20)/.8),retract=soft((dist-1.7)/3.2);
     obj.model.visible=presence*retract>.012;
     obj.model.scale.setScalar(Math.max(.02,fit*(.5+.5*presence)*retract));
     obj.model.position.z=(1-presence)*-.5;
     obj.animate(time,presence);
   });
   dustObj.visible=descend<.35;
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
 return {update(progress,point){p=progress;cursor={...point};schedule();},dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();document.removeEventListener("visibilitychange",visibility);canvas.removeEventListener("webglcontextlost",lost);canvas.removeEventListener("webglcontextrestored",restored);const materials=new Set(),geometries=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());texture.dispose();env.dispose();releasePost();renderer.dispose();}};
}
