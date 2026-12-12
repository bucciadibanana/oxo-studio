import * as T from "three";
// OXO / PRISM DESCENT — original spatial architecture, no imported shaders.
// One continuous folded shell, with an open flared throat and five vaulted
// chambers. The same geometry function drives both the walls and the camera.
export const SHAFT_LENGTH=84;
const ENTRY=-2.65,TAU=Math.PI*2;
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
const mix=T.MathUtils.lerp;
export function shaftCenter(d){
  const k=smooth(d/11);
  return new T.Vector3(k*(1.12*Math.sin(d*.105)+.30*Math.sin(d*.23)),-1.99-d,k*(.91*Math.sin(d*.092+.45)+.20*Math.sin(d*.19)));
}
// d / outer radius / polygon sides. The narrow necks are kept above 1.8
// world units of clear radial space even after inserting the metal frames.
const PROFILE=[
 [ENTRY,4.85,8],[-1.40,3.95,8],[0,2.10,0],
 [4,2.76,6],[9,4.38,6],[15,3.90,6],[18,2.62,6],
 [24,4.60,4],[30,4.38,4],[34,2.72,6],
 [40,4.64,8],[46,4.10,8],[51,2.66,6],
 [56,4.40,5],[63,4.72,5],[67,2.72,6],
 [72,4.46,6],[78,3.96,6],[81,2.75,6],[84,2.35,6]
];
function rotation(d){return d*.078+.24*Math.sin(d*.135);}
function polygon(a,n){
 if(n===0)return 1;
 const step=TAU/n,x=((a+Math.PI/n)%step+step)%step-Math.PI/n;
 return mix(1,Math.cos(Math.PI/n)/Math.cos(x),.87);
}
function profile(d){
 let i=0;
 while(i<PROFILE.length-2&&d>PROFILE[i+1][0])i++;
 const a=PROFILE[i],b=PROFILE[i+1],f=smooth((d-a[0])/(b[0]-a[0]));
 return {r:mix(a[1],b[1],f),n0:a[2],n1:b[2],f,theta:rotation(d)};
}
function radius(p,a){
 const shape=mix(polygon(a-p.theta,p.n0),polygon(a-p.theta,p.n1),p.f);
 return p.r*shape;
}
function wallPoint(d,a,inset=0,p=profile(d),c=shaftCenter(d)){
 const r=radius(p,a)-inset;
 return new T.Vector3(c.x+Math.cos(a)*r,c.y,c.z+Math.sin(a)*r);
}
// Build indexed geometry with consistent outward winding. The visible faces
// are the inner faces, including the entrance's upward-facing flare.
function buildSurface(rows,around){
 const positions=[],uv=[],indices=[];
 rows.forEach(({d,inset})=>{
   const p=profile(d),c=shaftCenter(d);
   for(let j=0;j<=around;j++){
     const a=j/around*TAU;
     positions.push(...wallPoint(d,a,inset,p,c).toArray());
     uv.push(j/around,(d-ENTRY)/(SHAFT_LENGTH-ENTRY));
   }
 });
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<around;j++){
   const a=i*(around+1)+j,b=a+1,c=a+around+1,e=c+1;
   indices.push(a,b,c,b,e,c);
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 // Smooth the periodic angular seam, retaining the actual polygon folds.
 const normal=g.attributes.normal,p=new T.Vector3(),q=new T.Vector3();
 for(let i=0;i<rows.length;i++){
   const a=i*(around+1),b=a+around;
   p.fromBufferAttribute(normal,a).add(q.fromBufferAttribute(normal,b)).normalize();
   normal.setXYZ(a,p.x,p.y,p.z);normal.setXYZ(b,p.x,p.y,p.z);
 }
 normal.needsUpdate=true;g.computeBoundingSphere();return g;
}
function makeShell(){
 // More samples near the mouth for smooth flare-to-throat transition.
 const rows=Array.from({length:29},(_,i)=>({d:ENTRY*(1-i/28),inset:0}));
 for(let i=1;i<=360;i++)rows.push({d:SHAFT_LENGTH*i/360,inset:0});
 return buildSurface(rows,120);
}
function band(d,w,inset){
 return buildSurface([
   {d:d-w,inset:.008},{d:d-w*.69,inset},
   {d:d+w*.69,inset},{d:d+w,inset:.008}
 ],120);
}
function inlay(d,w,inset){
 return buildSurface([{d:d-w,inset},{d:d+w,inset}],120);
}
// Real PBR lighting/environment reflections, with a small original GLSL
// extension for the anodized facets and integrated optical inlays.
function vaultMaterial(uniforms){
 const mat=new T.MeshPhysicalMaterial({
   color:0x66707c,metalness:.90,roughness:.27,clearcoat:.65,
   clearcoatRoughness:.23,iridescence:.12,iridescenceIOR:1.42,
   emissive:0x04070c,emissiveIntensity:1,side:T.BackSide
 });
 mat.onBeforeCompile=shader=>{
   shader.uniforms.uVaultTime=uniforms.time;
   shader.uniforms.uVaultTravel=uniforms.travel;
   shader.uniforms.uVaultOpen=uniforms.open;
   shader.vertexShader="varying vec2 vOxoVaultUv;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvOxoVaultUv=uv;");
   shader.fragmentShader="varying vec2 vOxoVaultUv;\nuniform float uVaultTime;\nuniform float uVaultTravel;\nuniform float uVaultOpen;\n"+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`
#include <color_fragment>
float oxoDepth=-2.65+vOxoVaultUv.y*86.65;
float oxoA=vOxoVaultUv.x*6.28318530718;
float oxoPhi=oxoA-oxoDepth*.078-.24*sin(oxoDepth*.135);
float oxoTint=.5+.5*sin(oxoDepth*.093+.65*cos(oxoPhi*2.0));
float oxoPanel=.5+.5*cos(oxoPhi*6.0+.33*sin(oxoDepth*.6));
float oxoFold=pow(oxoPanel,2.0);
float oxoBrush=.5+.5*sin(oxoDepth*58.0+.3*sin(oxoPhi*6.0));
float oxoSeam=pow(.5+.5*cos(oxoDepth*1.38+1.25*sin(oxoPhi*3.0)),36.0);
float oxoLong=pow(.5+.5*cos(oxoPhi*2.0+.20*sin(oxoDepth*.17)),62.0);
float oxoShort=pow(.5+.5*cos(oxoPhi*6.0),85.0)*smoothstep(.72,.93,.5+.5*cos(oxoDepth*.76));
float oxoPulse=pow(.5+.5*sin(oxoDepth*.52-uVaultTime*.74),6.0);
vec3 oxoSteel=mix(vec3(.055,.078,.115),vec3(.11,.12,.17),oxoTint);
diffuseColor.rgb=oxoSteel*(.69+.66*oxoFold+.05*oxoBrush)*(1.0-.33*oxoSeam);

`);
   shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>",`
#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+.11*(1.0-oxoFold)+.03*oxoBrush-.035*oxoLong,.20,.43);

`);
   shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",`
#include <emissivemap_fragment>
vec3 oxoIce=mix(vec3(.12,.52,.86),vec3(.40,.27,.76),oxoTint);
float oxoSweep=exp(-abs(oxoDepth-uVaultTravel-7.5)*.19);
float oxoMouth=1.0-smoothstep(-1.7,4.0,oxoDepth);
float oxoGlow=(oxoLong*(.20+.34*oxoPulse)+oxoShort*.14+oxoSeam*.012+oxoMouth*.06+oxoSweep*.065)*uVaultOpen;
totalEmissiveRadiance+=oxoIce*oxoGlow;

`);
 };
 mat.customProgramCacheKey=()=>"oxo-prismatic-vault-v1";
 return mat;
}
export function createMatteoShaderTunnel(parent){
 const group=new T.Group();parent.add(group);
 const uniforms={time:{value:0},travel:{value:0},open:{value:0}};
 group.add(new T.Mesh(makeShell(),vaultMaterial(uniforms)));
 const frameMat=new T.MeshStandardMaterial({color:0x394550,metalness:.92,roughness:.26,side:T.DoubleSide});
 const lightMat=new T.MeshStandardMaterial({color:0xb5dce7,metalness:.32,roughness:.22,emissive:0x77b7df,emissiveIntensity:.75,side:T.DoubleSide});
 // Architectural ribs mark chamber thresholds, not a row of repetitive
 // floating rings. The metal frame follows the exact wall and has depth.
 const frames=[[-1.86,.24,.13],[2.25,.25,.16],[18,.40,.19],[34,.42,.19],[51,.40,.19],[67,.42,.19],[81,.32,.16]];
 for(const [d,w,h] of frames){
   group.add(new T.Mesh(band(d,w,h),frameMat));
   group.add(new T.Mesh(inlay(d,w*.065,h+.012),lightMat));
 }
 // A dark endcap is beyond the final camera mark.
 const end=new T.Mesh(new T.CircleGeometry(5.1,64),new T.MeshBasicMaterial({color:0x05090e,side:T.DoubleSide}));
 end.rotation.x=Math.PI/2;end.position.copy(shaftCenter(SHAFT_LENGTH));group.add(end);
 return {group,update(time,travel,open=1){
   uniforms.time.value=time;uniforms.travel.value=travel;uniforms.open.value=open;
   lightMat.emissiveIntensity=.08+open*(.66+.07*Math.sin(time*.6));
 }};
}
