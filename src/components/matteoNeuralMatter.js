import * as T from "three";
// OXO / neural matter. Original procedural shading and geometry.
const TAU=Math.PI*2;
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}

// Preserve the MRI mesh and its lighting model. A local-space field creates
// fine optical variations and travelling light within the anatomical folds.
export function finishCortex(material,uniforms){
 material.color.set("#9dafbe");material.vertexColors=false;
 material.metalness=.18;material.roughness=.39;
 material.emissive.set("#07111b");material.emissiveIntensity=.09;
 if("clearcoat" in material){material.clearcoat=.36;material.clearcoatRoughness=.39;}
 if("iridescence" in material){material.iridescence=.025;material.iridescenceIOR=1.36;}
 if("sheen" in material){material.sheen=.13;material.sheenColor.set("#b5d3eb");material.sheenRoughness=.69;}
 material.onBeforeCompile=shader=>{
   shader.uniforms.uOxoTime=uniforms.time;
   shader.uniforms.uOxoEnergy=uniforms.energy;
   shader.uniforms.uOxoScan=uniforms.scan;
   shader.uniforms.uOxoMode=uniforms.mode;
   shader.uniforms.uOxoDissolve=uniforms.dissolve;
   shader.uniforms.uOxoAssembly=uniforms.assembly;
   shader.vertexShader="attribute float aOxoCavity; varying float vOxoCavity; varying vec3 vOxoCortex;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvOxoCortex=position; vOxoCavity=aOxoCavity;");
   shader.fragmentShader=`
varying vec3 vOxoCortex;
varying float vOxoCavity;
uniform float uOxoTime;
uniform float uOxoEnergy;
uniform float uOxoScan;
uniform float uOxoMode;
uniform float uOxoDissolve;
uniform float uOxoAssembly;
float oxoHash(vec3 p){
 p=fract(p*.3183099+vec3(.11,.37,.73));p*=17.0;
 return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
}
float oxoNoise(vec3 x){
 vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(oxoHash(i),oxoHash(i+vec3(1,0,0)),f.x),mix(oxoHash(i+vec3(0,1,0)),oxoHash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(oxoHash(i+vec3(0,0,1)),oxoHash(i+vec3(1,0,1)),f.x),mix(oxoHash(i+vec3(0,1,1)),oxoHash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
`+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`
#include <color_fragment>
vec3 oxoP=vOxoCortex;
float oxoGrain=oxoNoise(oxoP*83.0);
float oxoBroad=oxoNoise(oxoP*4.5);
float oxoRidge=oxoNoise(oxoP*16.0+oxoBroad*2.0);
float oxoCut=.65*oxoNoise(oxoP*28.0)+.35*oxoNoise(oxoP*65.0);
float oxoThreshold=mix(-.11,1.11,uOxoDissolve);
float oxoAssemblyHeight=mix(1.59,-1.59,uOxoAssembly);
if(oxoP.y<oxoAssemblyHeight+.045*(oxoGrain-.5))discard;
if(oxoCut<oxoThreshold)discard;
float oxoAssemblyEdge=exp(-abs(oxoP.y-oxoAssemblyHeight)*22.0)*(1.0-smoothstep(.88,1.0,uOxoAssembly));
float oxoEdge=exp(-abs(oxoCut-oxoThreshold)*26.0)*sin(3.14159265*uOxoDissolve);
float oxoFront=exp(-abs(oxoP.y-uOxoScan)*20.0)*uOxoMode;
float oxoCrease=smoothstep(.46,.79,vOxoCavity);
float oxoSurface=smoothstep(.12,.56,1.0-vOxoCavity);
float oxoMarble=.5+.5*sin(oxoP.y*3.5+oxoP.z*4.2+oxoBroad*2.2);
vec3 oxoStone=mix(vec3(.095,.155,.20),vec3(.39,.46,.51),oxoSurface*.75+oxoBroad*.20);
oxoStone=mix(oxoStone,vec3(.052,.105,.18),oxoCrease*.68);
diffuseColor.rgb=oxoStone*(.86+.15*oxoRidge+.065*oxoGrain);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.28,.43),uOxoMode*.30);

`);
   shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>",`
#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+(oxoGrain-.5)*.12+(oxoRidge-.5)*.10+oxoCrease*.11,.23,.54);
`);
   shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",`
#include <emissivemap_fragment>
float oxoPulse=pow(.5+.5*sin(oxoP.y*4.5+oxoP.z*2.0-uOxoTime*.56+oxoBroad*3.0),7.0);
vec3 oxoLight=mix(vec3(.12,.38,.53),vec3(.37,.49,.59),oxoMarble);
float oxoSignal=oxoCrease*(.025+.26*oxoPulse)*uOxoEnergy;
totalEmissiveRadiance+=oxoLight*(oxoEdge*.72+oxoFront*.30+oxoSignal)+vec3(.18,.50,.70)*oxoAssemblyEdge*.68;
`);
 };
 material.customProgramCacheKey=()=>"oxo-cortex-gallery-scan-v6";
 material.needsUpdate=true;
}

// Organic annular throat. The inner edge is exactly the first circular
// cross-section of the existing tunnel: radius 2.10, y=-1.99.
function mouthPoint(t,a,open=1){
 const k=smooth(t);
 const turn=a+t*.86;
 const ribs=.5+.5*Math.cos(turn*7.0+.45*Math.sin(a*3));
 const flare=Math.pow(k,.83);
 const radius=2.10+flare*(2.15+.28*ribs);
 const y=-1.99+1.05*k+.52*k*Math.pow(ribs,2.4)+.11*k*Math.sin(turn*3);
 return new T.Vector3(radius*Math.cos(a),y,radius*Math.sin(a));
}
function mouthGeometry(){
 const radial=48,around=180,positions=[],uv=[],indices=[];
 for(let i=0;i<=radial;i++)for(let j=0;j<=around;j++){
   const t=i/radial,a=j/around*TAU;
   positions.push(...mouthPoint(t,a).toArray());uv.push(j/around,t);
 }
 for(let i=0;i<radial;i++)for(let j=0;j<around;j++){
   const a=i*(around+1)+j,b=a+1,c=a+around+1,d=c+1;
   indices.push(a,b,c,b,d,c);
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 const n=g.attributes.normal,p=new T.Vector3(),q=new T.Vector3();
 for(let i=0;i<=radial;i++){const a=i*(around+1),b=a+around;p.fromBufferAttribute(n,a).add(q.fromBufferAttribute(n,b)).normalize();n.setXYZ(a,p.x,p.y,p.z);n.setXYZ(b,p.x,p.y,p.z);}
 n.needsUpdate=true;g.computeBoundingSphere();return g;
}
const mouthVertex=`
varying vec2 vMouthUv;
varying vec3 vMouthWorld;
varying vec3 vMouthN;
void main(){
 vMouthUv=uv;
 vec4 world=modelMatrix*vec4(position,1.0);
 vMouthWorld=world.xyz;vMouthN=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*world;
}
`;
const mouthFragment=`
uniform float uTime;
uniform float uOpen;
varying vec2 vMouthUv;
varying vec3 vMouthWorld;
varying vec3 vMouthN;
void main(){
 float a=vMouthUv.x*6.28318530718,t=vMouthUv.y;
 float angle=a+t*.86;
 float ribs=.5+.5*cos(angle*7.0+.45*sin(a*3.0));
 float fine=.5+.5*sin(t*185.0+4.0*sin(angle*7.0));
 float circuit=pow(.5+.5*cos(angle*14.0+.65*sin(t*8.0)),26.0);
 float seams=pow(.5+.5*cos(t*34.0+2.6*sin(angle*7.0)),21.0);
 float flow=exp(-abs(t-(1.0-uOpen)) * 12.0);
 float pulse=.55+.45*sin(t*12.0-uTime*1.15+sin(a*3.0));
 vec3 n=normalize(vMouthN)*(gl_FrontFacing?1.0:-1.0);
 vec3 eye=normalize(cameraPosition-vMouthWorld);
 vec3 l=normalize(vec3(.42,.82,.39)),r=normalize(vec3(-.72,.35,-.3));
 float spec=pow(max(0.0,dot(n,normalize(l+eye))),32.0);
 float rim=pow(max(0.0,dot(n,normalize(r+eye))),13.0);
 float fresnel=pow(1.0-abs(dot(n,eye)),2.3);
 vec3 tint=mix(vec3(.13,.62,.92),vec3(.53,.27,.87),.5+.5*sin(angle*2.0+t*2.2));
 vec3 metal=mix(vec3(.022,.035,.057),vec3(.17,.21,.27),ribs*.67);
 vec3 col=metal*(.77+.17*fine+.3*max(0.0,dot(n,l)))+vec3(.65,.78,.91)*spec*.64+tint*rim*.22;
 col+=tint*(fresnel*.10+seams*.055+circuit*(.10+.23*pulse)*uOpen+flow*.22);
 // A dark outer edge, no flat plate and no hard cut to the surrounding void.
 col*=1.0-smoothstep(.83,1.0,t)*.55;
 col=mix(vec3(.012,.019,.032),col,exp(-length(cameraPosition-vMouthWorld)*.034));
 gl_FragColor=vec4(col,1.0);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`;
export function createNeuralMouth(parent){
 const group=new T.Group();parent.add(group);
 const uniforms={uTime:{value:0},uOpen:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,vertexShader:mouthVertex,fragmentShader:mouthFragment,side:T.DoubleSide});
 group.add(new T.Mesh(mouthGeometry(),mat));
 const rail=new T.MeshStandardMaterial({color:0x9cc8e0,metalness:.48,roughness:.27,emissive:0x548bcc,emissiveIntensity:.70});
 for(let i=0;i<7;i++){
   const points=[];
   for(let j=0;j<=60;j++){
     const t=.015+.95*j/60,a=i*TAU/7-t*.86;
     const p=mouthPoint(t,a);p.y+=.015;points.push(p);
   }
   const curve=new T.CatmullRomCurve3(points);
   group.add(new T.Mesh(new T.TubeGeometry(curve,64,.012,6,false),rail));
 }
 return {update(time,progress){uniforms.uTime.value=time;uniforms.uOpen.value=progress;rail.emissiveIntensity=.20+progress*.95;}};
}
const transferVertex=`
attribute float aDelay;
attribute float aSeed;
uniform mat4 uBrain;
uniform float uProgress;
uniform float uMouthY;
uniform float uPixel;
varying float vAlpha;
varying vec3 vColor;
void main(){
 float t=clamp((uProgress-aDelay)/.77,0.0,1.0);
 float e=t*t*(3.0-2.0*t);
 vec3 from=(uBrain*vec4(position,1.0)).xyz;
 float angle=aSeed*6.2831853+e*1.85;
 float r=(.32+.52*aSeed)*sin(e*3.14159265);
 vec3 to=vec3(.24*cos(angle),uMouthY-2.4-.8*aSeed,.24*sin(angle));
 vec3 p=mix(from,to,e);
 p.x+=r*cos(angle);p.z+=r*sin(angle);
 vec4 mv=viewMatrix*vec4(p,1.0);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp((1.3+2.2*aSeed)*uPixel*6.0/max(1.0,-mv.z),1.0,5.0);
 vAlpha=smoothstep(.0,.11,uProgress)*(1.0-smoothstep(.77,1.0,uProgress))*(.20+.48*sin(3.14159265*t));
 vColor=mix(vec3(.32,.54,.67),vec3(.78,.82,.84),aSeed);
}
`;
const transferFragment=`
varying float vAlpha;
varying vec3 vColor;
void main(){
 float r=length(gl_PointCoord-.5)*2.0;
 float a=exp(-r*r*5.0)*(1.0-smoothstep(.70,1.0,r));
 gl_FragColor=vec4(vColor*1.15,a*vAlpha);
 #include <colorspace_fragment>
}
`;
export function createNeuralTransfer(parent,source){
 const src=source.geometry.getAttribute("position"),rng=seeded(86571);
 const count=Math.min(960,src.count),positions=[],delays=[],seeds=[];
 for(let i=0;i<count;i++){
   const j=Math.floor(i*src.count/count);
   positions.push(src.getX(j),src.getY(j),src.getZ(j));delays.push(rng()*.23);seeds.push(rng());
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 g.setAttribute("aDelay",new T.Float32BufferAttribute(delays,1));
 g.setAttribute("aSeed",new T.Float32BufferAttribute(seeds,1));
 const uniforms={uBrain:{value:new T.Matrix4()},uProgress:{value:0},uMouthY:{value:-1.99},uPixel:{value:1}};
 const mat=new T.ShaderMaterial({uniforms,vertexShader:transferVertex,fragmentShader:transferFragment,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const obj=new T.Points(g,mat);obj.frustumCulled=false;obj.visible=false;obj.renderOrder=9;parent.add(obj);
 return {update(progress,brainMatrix,mouthY,dpr){obj.visible=progress>.001&&progress<.999;uniforms.uProgress.value=progress;uniforms.uBrain.value.copy(brainMatrix);uniforms.uMouthY.value=mouthY;uniforms.uPixel.value=dpr;}};
}
