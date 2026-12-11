import { readFile, writeFile } from "node:fs/promises";
import { deflateSync } from "node:zlib";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { PerspectiveCamera, Vector3, Matrix4, Euler } from "three";
import { normalizeRestorationGeometry, ARTEC_ROLL, ARTEC_YAW } from "../src/components/restorationGeometry.js";

const dir=new URL("../public/models/",import.meta.url);
const camera=new PerspectiveCamera(35,1,.1,60);
const light=new Vector3(-.55,.7,.9).normalize(),fill=new Vector3(.95,.12,-.42).normalize();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const srgb=x=>Math.round(255*clamp(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055,0,1));
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function chunk(type,data){
  const name=Buffer.from(type),head=Buffer.alloc(8),tail=Buffer.alloc(4);
  head.writeUInt32BE(data.length);name.copy(head,4);
  let crc=0xffffffff;
  for(const a of [name,data])for(const x of a)crc=crcTable[(crc^x)&255]^(crc>>>8);
  tail.writeUInt32BE((crc^0xffffffff)>>>0);
  return Buffer.concat([head,data,tail]);
}
function png(w,h,rgba){
  const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w,0);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=6;
  const raw=Buffer.alloc((w*4+1)*h);
  for(let y=0;y<h;y++)Buffer.from(rgba.buffer,rgba.byteOffset+y*w*4,w*4).copy(raw,y*(w*4+1)+1);
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",hdr),chunk("IDAT",deflateSync(raw,{level:9})),chunk("IEND",Buffer.alloc(0))]);
}
function render(geo,w,h,angle=-.28,tilt=.02){
  camera.aspect=w/h;
  camera.position.set(0,.035,6.45*Math.max(1,.72/camera.aspect));
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const rotate=new Matrix4().makeRotationFromEuler(new Euler(tilt,angle,0));
  const transform=new Matrix4().multiplyMatrices(camera.matrixWorldInverse,rotate);
  const pos=geo.getAttribute("position"),normal=geo.getAttribute("normal");
  const x=new Float32Array(pos.count),y=new Float32Array(pos.count),z=new Float32Array(pos.count),sh=new Float32Array(pos.count);
  const v=new Vector3(),n=new Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(transform);
    z[i]=v.z;
    v.applyMatrix4(camera.projectionMatrix);
    x[i]=(v.x*.5+.5)*(w-1);y[i]=(.5-v.y*.5)*(h-1);
    n.fromBufferAttribute(normal,i).transformDirection(rotate);
    sh[i]=.25+.68*Math.max(0,n.dot(light))+.15*Math.max(0,n.dot(fill));
  }
  const pixels=new Uint8Array(w*h*4),depth=new Float32Array(w*h);depth.fill(-Infinity);
  for(let i=0;i<pos.count;i+=3){
    const j=i+1,k=i+2,den=(y[j]-y[k])*(x[i]-x[k])+(x[k]-x[j])*(y[i]-y[k]);
    if(Math.abs(den)<1e-8)continue;
    const minX=clamp(Math.floor(Math.min(x[i],x[j],x[k])),0,w-1),maxX=clamp(Math.ceil(Math.max(x[i],x[j],x[k])),0,w-1);
    const minY=clamp(Math.floor(Math.min(y[i],y[j],y[k])),0,h-1),maxY=clamp(Math.ceil(Math.max(y[i],y[j],y[k])),0,h-1);
    for(let py=minY;py<=maxY;py++)for(let px=minX;px<=maxX;px++){
      const a=((y[j]-y[k])*(px+.5-x[k])+(x[k]-x[j])*(py+.5-y[k]))/den;
      const b=((y[k]-y[i])*(px+.5-x[k])+(x[i]-x[k])*(py+.5-y[k]))/den,c=1-a-b;
      if(a<0||b<0||c<0)continue;
      const d=a*z[i]+b*z[j]+c*z[k],at=py*w+px;
      if(d<=depth[at])continue;
      depth[at]=d;
      const s=a*sh[i]+b*sh[j]+c*sh[k]+.035,o=at*4;
      pixels[o]=srgb(.82*s);pixels[o+1]=srgb(.74*s);pixels[o+2]=srgb(.62*s);pixels[o+3]=255;
    }
  }
  return pixels;
}

try{
  const source=await readFile(new URL("artec-head.stl",dir));
  const raw=new STLLoader().parse(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength));
  raw.computeBoundingBox();const size=raw.boundingBox.getSize(new Vector3());
  const geometry=normalizeRestorationGeometry(raw.clone());
  await writeFile(new URL("artec-head-poster.png",dir),png(640,800,render(geometry,640,800)));
  console.log("Artec opening poster prepared from mesh, 640x800; raw axes:",size.toArray().map(n=>n.toFixed(2)).join(", "),"; roll:",ARTEC_ROLL,"yaw:",ARTEC_YAW);
  geometry.dispose();
  // Preview-only geometry contact sheet: first row roll=0, second roll=PI.
  // Columns rotate about Y at 0, PI/2, PI and 3PI/2.
  const tw=100,th=125,sw=tw*4,sh=th*2,contact=new Uint8Array(sw*sh*4);
  for(let row=0;row<2;row++){
    const g=normalizeRestorationGeometry(raw.clone(),{roll:row*Math.PI,yaw:0});
    for(let col=0;col<4;col++){
      const tile=render(g,tw,th,col*Math.PI/2,0);
      for(let y=0;y<th;y++)contact.set(tile.subarray(y*tw*4,(y+1)*tw*4),((row*th+y)*sw+col*tw)*4);
    }
    g.dispose();
  }
  raw.dispose();
  const data=png(sw,sh,contact).toString("base64");
  const parts=data.match(/.{1,1400}/g)||[];
  parts.forEach((s,i)=>console.log("OXO_ARTEC_QA "+i+"/"+parts.length+" "+s));
}catch(e){console.warn("Artec poster unavailable:",e.message);}
