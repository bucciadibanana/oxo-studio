import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const source="https://upload.wikimedia.org/wikipedia/commons/3/36/3DPX-003765_3DModel_of_Brain_Nevit_Dilmen.stl";
const target=new URL("../public/models/nevit-brain.stl",import.meta.url);
const sha="81855d6ea07fd3eef1c102b315f52a9e0d76a362";
const valid=b=>b.length===4121984&&createHash("sha1").update(b).digest("hex")===sha;
try{const cached=await readFile(target);if(valid(cached)){console.log("MRI brain asset verified from cache.");process.exit(0);}}catch{}
let last;
for(let i=0;i<2;i++){
 try{
   const r=await fetch(source,{headers:{"User-Agent":"OXO-Studio-brain-viewer/1.0 (https://oxostudio.it)"},signal:AbortSignal.timeout(45000)});
   if(!r.ok)throw Error("HTTP "+r.status);
   const bytes=Buffer.from(await r.arrayBuffer());
   if(!valid(bytes))throw Error("Unexpected original STL hash/length");
   await mkdir(new URL("../public/models/",import.meta.url),{recursive:true});
   await writeFile(target,bytes);
   console.log("MRI brain: original Nevit Dilmen STL verified, 82438 triangles, CC BY-SA 3.0.");
   process.exit(0);
 }catch(e){last=e;console.warn("MRI brain download attempt "+(i+1)+": "+e.message);}
}
throw Error("Cannot prepare licensed MRI model: "+last?.message);
