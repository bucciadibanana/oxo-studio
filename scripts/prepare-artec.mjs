import { mkdir, readFile, writeFile } from "node:fs/promises";
import { inflateRawSync } from "node:zlib";
import { STLLoader } from "three/addons/loaders/STLLoader.js";

const source="https://cdn.artec3d.com/content-hub-3dmodels/head_sculpture.zip?VersionId=3GfyI6gCWOOOaILwuu7P1pA5f24erZ0N";
const dir=new URL("../public/models/",import.meta.url),target=new URL("artec-head.stl",dir);
const MAX=24*1024*1024;
function valid(b){return b.length>=134&&b.length<=MAX&&84+b.readUInt32LE(80)*50===b.length&&b.readUInt32LE(80)>0;}
function extractStl(zip){
  // Read central directory, which also handles entries using data descriptors.
  let e=-1;for(let i=zip.length-22;i>=Math.max(0,zip.length-65557);i--)if(zip.readUInt32LE(i)===0x06054b50&&i+22+zip.readUInt16LE(i+20)===zip.length){e=i;break;}
  if(e<0)throw Error("ZIP directory not found");
  const count=zip.readUInt16LE(e+10);let off=zip.readUInt32LE(e+16);
  if(count>2000||off>=zip.length)throw Error("Invalid ZIP directory");
  for(let n=0;n<count;n++){
    if(off+46>zip.length||zip.readUInt32LE(off)!==0x02014b50)throw Error("Invalid ZIP entry");
    const flags=zip.readUInt16LE(off+8),method=zip.readUInt16LE(off+10),compressed=zip.readUInt32LE(off+20),size=zip.readUInt32LE(off+24);
    const nl=zip.readUInt16LE(off+28),xl=zip.readUInt16LE(off+30),cl=zip.readUInt16LE(off+32),local=zip.readUInt32LE(off+42);
    if(off+46+nl+xl+cl>zip.length)throw Error("Invalid ZIP entry length");
    const name=zip.toString("utf8",off+46,off+46+nl);
    off+=46+nl+xl+cl;
    if(!/\.stl$/i.test(name)||name.includes("__MACOSX")||name.split("/").pop().startsWith("._"))continue;
    if((flags&1)||size>MAX||compressed>MAX||local+30>zip.length||zip.readUInt32LE(local)!==0x04034b50)throw Error("Unsupported STL entry");
    const start=local+30+zip.readUInt16LE(local+26)+zip.readUInt16LE(local+28);
    if(start+compressed>zip.length)throw Error("Invalid compressed STL");
    const payload=zip.subarray(start,start+compressed);
    const out=method===0?payload:method===8?inflateRawSync(payload,{maxOutputLength:MAX}):null;
    if(!out||out.length!==size)throw Error("Invalid STL extraction");
    return out;
  }
  throw Error("No STL in Artec archive");
}
function binaryStl(bytes){
  if(valid(bytes))return bytes;
  // Convert an ASCII STL, if supplied, into binary to avoid an extra loader path.
  const geo=new STLLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  const p=geo.getAttribute("position"),n=geo.getAttribute("normal");
  if(!p||p.count<3||p.count%3||p.count/3*50+84>MAX)throw Error("Invalid geometry");
  const out=Buffer.alloc(84+p.count/3*50);out.write("Head sculpture by Artec 3D / CC BY 4.0");out.writeUInt32LE(p.count/3,80);
  for(let i=0;i<p.count/3;i++){
    const offset=84+i*50,j=i*3;
    const values=[n.getX(j),n.getY(j),n.getZ(j)];
    for(let k=0;k<3;k++)values.push(p.getX(j+k),p.getY(j+k),p.getZ(j+k));
    if(values.some(v=>!Number.isFinite(v)))throw Error("Nonfinite STL");
    values.forEach((v,k)=>out.writeFloatLE(v,offset+k*4));
  }
  geo.dispose();return out;
}
try{
  try{const b=await readFile(target);if(valid(b)){console.log("Artec head STL cached:",b.length);process.exit(0);}}catch{}
  const res=await fetch(source,{signal:AbortSignal.timeout(45000),headers:{"User-Agent":"OXO-Studio-model-preparation/1.0 (https://oxostudio.it)"}});
  if(!res.ok)throw Error("Artec HTTP "+res.status);
  const bytes=Buffer.from(await res.arrayBuffer());
  if(bytes.length>MAX)throw Error("Artec archive too large");
  const stl=binaryStl(extractStl(bytes));
  if(!valid(stl))throw Error("Invalid final STL");
  await mkdir(dir,{recursive:true});await writeFile(target,stl);
  console.log("Artec head prepared:",stl.length,"bytes;",stl.readUInt32LE(80),"triangles. Head sculpture by Artec 3D / CC BY 4.0.");
}catch(e){
  // Do not block unrelated pages if the external asset host is unavailable.
  console.warn("Artec model unavailable; restoration uses labelled fallback:",e.message);
}
