import { mkdir, writeFile, readFile } from "node:fs/promises";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { Vector3 } from "three";
const source="https://upload.wikimedia.org/wikipedia/commons/4/4d/David_%28Michelangelo%29.stl";
const target=new URL("../public/models/david-points.bin",import.meta.url);
try { const data=await readFile(target); if(data.length===420000*16)process.exit(0); } catch {}
const response=await fetch(source,{headers:{"User-Agent":"OXO-Studio-David-point-cloud/1.0 (https://oxostudio.it)"},signal:AbortSignal.timeout(90000)});
if(!response.ok)throw Error("David source: "+response.status);
const bytes=await response.arrayBuffer();
if(bytes.byteLength!==59997484)throw Error("Unexpected David STL size");
const mesh=new STLLoader().parse(bytes);
mesh.computeBoundingBox();
const box=mesh.boundingBox, size=box.getSize(new Vector3()), center=box.getCenter(new Vector3());
const up=size.z>size.y&&size.z>size.x?2:1;
const height=up===2?size.z:size.y;
const pos=mesh.getAttribute("position"), triangles=pos.count/3;
const cumulative=new Float64Array(triangles);
const a=new Vector3(),b=new Vector3(),c=new Vector3(),u=new Vector3(),v=new Vector3(),n=new Vector3();
let sum=0;
for(let i=0;i<triangles;i++){a.fromBufferAttribute(pos,i*3);b.fromBufferAttribute(pos,i*3+1);c.fromBufferAttribute(pos,i*3+2);sum+=u.subVectors(b,a).cross(v.subVectors(c,a)).length();cumulative[i]=sum;}
let seed=8271;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const out=new Float32Array(420000*4);
const light=new Vector3(-.4,.7,.6).normalize();
const normals=mesh.getAttribute("normal");
for(let i=0;i<420000;i++){
 const r=rand()*sum;let lo=0,hi=triangles-1;while(lo<hi){const m=(lo+hi)>>1;if(cumulative[m]<r)lo=m+1;else hi=m;}
 a.fromBufferAttribute(pos,lo*3);b.fromBufferAttribute(pos,lo*3+1);c.fromBufferAttribute(pos,lo*3+2);
 n.subVectors(b,a).cross(v.subVectors(c,a)).normalize();
 let p=rand(),q=rand();if(p+q>1){p=1-p;q=1-q;}
 u.copy(a).addScaledVector(v.subVectors(b,a),p).addScaledVector(v.subVectors(c,a),q).sub(center).multiplyScalar(3/height);
 if(up===2){u.set(u.x,u.z,-u.y);n.set(n.x,n.z,-n.y);}
 out[i*4]=u.x;out[i*4+1]=u.y;out[i*4+2]=u.z;out[i*4+3]=.26+.73*Math.max(0,n.dot(light));
}
await mkdir(new URL("../public/models/",import.meta.url),{recursive:true});
await writeFile(target,Buffer.from(out.buffer));
console.log("David: 420000 surface points generated from Scan the World STL (CC BY-SA 4.0).");
