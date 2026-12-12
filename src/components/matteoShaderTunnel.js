import * as T from "three";
// OXO / neural interior. An organic physical surface with natural asymmetry.
// The camera follows the same centreline as the sampled geometry.
export const SHAFT_LENGTH=92;
const ENTRY=-3.25,TAU=Math.PI*2;
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
const mix=T.MathUtils.lerp;
function hash(x,y){
 let h=Math.imul(x+371,374761393)^Math.imul(y+191,668265263);
 h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;
}
function tileNoise(x,y,n){
 const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy);
 const mod=i=>((i%n)+n)%n;
 return mix(mix(hash(mod(ix),mod(iy)),hash(mod(ix+1),mod(iy)),fx),mix(hash(mod(ix),mod(iy+1)),hash(mod(ix+1),mod(iy+1)),fx),fy);
}
export function shaftCenter(d){
 const k=smooth(d/13);
 return new T.Vector3(k*(.92*Math.sin(d*.102)+.26*Math.sin(d*.22)),-1.99-d,k*(.79*Math.sin(d*.083+.4)+.24*Math.sin(d*.185)));
}
function shape(d,a){
 const mouth=1-smooth((d-ENTRY)/3.25),deep=smooth(d/12);
 // Broad asymmetric folds, not a series of concentric rings.
 const phase=a+.23*Math.sin(d*.15)+d*.043;
 const broad=.51*Math.sin(phase*3+.62*Math.sin(d*.24))+.28*Math.sin(phase*5-.34*Math.cos(d*.33))+.16*Math.cos(phase*9+d*.19);
 const coarse=.16*Math.sin(phase*14+d*.67+1.6*Math.sin(phase*4-d*.13));
 const fine=.045*Math.sin(phase*31+d*2.1)*Math.cos(d*.86+phase*3);
 const radius=2.65+2.40*mouth+deep*(.52+.42*Math.sin(d*.136)+.22*Math.sin(d*.29));
 const detail=(.48+.38*deep+.42*mouth)*(broad+coarse+fine);
 return {r:radius+detail,fold:broad,grain:coarse+fine};
}
function wallPoint(d,a,inset=0){
 const c=shaftCenter(d),q=shape(d,a),r=q.r-inset;
 return new T.Vector3(c.x+Math.cos(a)*r,c.y,c.z+Math.sin(a)*r);
}
function surface(){
 const around=160,depthSteps=416,positions=[],colors=[],uv=[],indices=[];
 const ash=new T.Color("#4b565f"),slate=new T.Color("#15212b"),pearl=new T.Color("#798481");
 for(let i=0;i<=depthSteps;i++){
   const d=ENTRY+(SHAFT_LENGTH-ENTRY)*i/depthSteps,c=shaftCenter(d);
   for(let j=0;j<=around;j++){
     const a=j/around*TAU,q=shape(d,a);
     positions.push(c.x+q.r*Math.cos(a),c.y,c.z+q.r*Math.sin(a));
     uv.push(j/around,i/depthSteps);
     // A small baked curvature/occlusion approximation gives depth to the
     // folds without artificial neon stripes or an expensive AO pass.
     const tone=unit(.53+q.fold*.53+q.grain*.31);
     const tint=slate.clone().lerp(ash,tone).lerp(pearl,.08+.08*Math.sin(a*2+d*.056));
     colors.push(tint.r,tint.g,tint.b);
   }
 }
 for(let i=0;i<depthSteps;i++)for(let j=0;j<around;j++){
   const a=i*(around+1)+j,b=a+1,c=a+around+1,e=c+1;
   indices.push(a,b,c,b,e,c);
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 const n=g.attributes.normal,p=new T.Vector3(),q=new T.Vector3();
 for(let i=0;i<=depthSteps;i++){
   const a=i*(around+1),b=a+around;
   p.fromBufferAttribute(n,a).add(q.fromBufferAttribute(n,b)).normalize();
   n.setXYZ(a,p.x,p.y,p.z);n.setXYZ(b,p.x,p.y,p.z);
 }
 n.needsUpdate=true;g.computeBoundingSphere();return g;
}
function texture(){
 const size=256,bytes=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size,v=y/size;
   const val=.49*tileNoise(u*8,v*8,8)+.28*tileNoise(u*21,v*21,21)+.16*tileNoise(u*53,v*53,53)+.07*tileNoise(u*101,v*101,101);
   const p=(y*size+x)*4,k=Math.round(255*val);bytes[p]=k;bytes[p+1]=k;bytes[p+2]=k;bytes[p+3]=255;
 }
 const tex=new T.DataTexture(bytes,size,size,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,13);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 tex.colorSpace=T.NoColorSpace;tex.needsUpdate=true;return tex;
}
function wallMaterial(bump){
 return new T.MeshPhysicalMaterial({
   color:0xffffff,vertexColors:true,metalness:.34,roughness:.39,
   clearcoat:.30,clearcoatRoughness:.34,bumpMap:bump,bumpScale:.077,
   side:T.BackSide,transparent:true,opacity:0,depthWrite:false,
   emissive:0x050b12,emissiveIntensity:.23,envMapIntensity:.60
 });
}
export function createMatteoShaderTunnel(parent){
 const group=new T.Group();parent.add(group);
 const bump=texture(),wall=wallMaterial(bump);
 group.add(new T.Mesh(surface(),wall));
 // A few bundles merge into the interior folds. They are physically round
 // curves, not additive flat bands stretching across the entire image.
 const fibres=new T.MeshStandardMaterial({color:0x7696a2,metalness:.30,roughness:.39,emissive:0x487890,emissiveIntensity:.16,transparent:true,opacity:0});
 for(let i=0;i<9;i++){
   const points=[],start=ENTRY+((i%3)*.65),end=SHAFT_LENGTH-4-(i%4)*4;
   const angle=i*TAU/9;
   for(let j=0;j<=230;j++){
     const d=mix(start,end,j/230),a=angle+.045*d+.19*Math.sin(d*.23+i*.51);
     points.push(wallPoint(d,a,.045+.022*Math.sin(d*.39+i)));
   }
   const curve=new T.CatmullRomCurve3(points);
   group.add(new T.Mesh(new T.TubeGeometry(curve,256,.016+(i%3)*.006,6,false),fibres));
 }
 const end=new T.Mesh(new T.CircleGeometry(5.4,80),new T.MeshBasicMaterial({color:0x05090e,side:T.DoubleSide}));
 end.rotation.x=Math.PI/2;end.position.copy(shaftCenter(SHAFT_LENGTH));group.add(end);
 return {group,update(time,travel,open=1){
   wall.opacity=smooth(open);wall.depthWrite=open>.88;
   fibres.opacity=.87*smooth(open);fibres.emissiveIntensity=.10+.18*open*(.65+.35*Math.sin(time*.66-travel*.048));
 },dispose(){bump.dispose();}};
}
