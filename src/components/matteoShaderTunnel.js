import * as T from "three";
// OXO / SYNAPTIC FLUX. An open, spatial fibre vortex, not a tube wall.
// All ribbons and particles live in the same world as the MRI brain.
export const SHAFT_LENGTH=96;
const ENTRY=-3.4,TAU=Math.PI*2;
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function shaftCenter(d){
 const k=smooth(d/13);
 return new T.Vector3(k*(.88*Math.sin(d*.115)+.34*Math.sin(d*.24)), -1.99-d, k*(.75*Math.sin(d*.093)+.25*Math.sin(d*.21)));
}
function radial(d){
 const flare=1-smooth((d-ENTRY)/3.4);
 const depth=smooth(d/9);
 return 2.36+3.45*flare+depth*(.72+.38*Math.sin(d*.205)+.20*Math.sin(d*.46));
}
function twist(d){
 // At the mouth the strands curl into a coherent vortex, then stretch
 // into slower, intertwined helices instead of repeated solid rings.
 return 1.5*(1-smooth((d-ENTRY)/6.7))+.105*d+.29*Math.sin(d*.14);
}
function fibrePoint(d,phase,layer,seed,side){
 const c=shaftCenter(d),entry=1-smooth((d-ENTRY)/5.5);
 const a=phase+twist(d)+.19*Math.sin(d*.29+seed*TAU)+layer*.12;
 const r=radial(d)+layer*(.65+.22*Math.sin(d*.16+phase))+.17*Math.sin(d*.34+phase*3.0);
 const width=(layer===0?.12:layer===1?.051:.021)*(1+.45*entry)*(.70+.65*seed);
 const angle=a+side*width;
 return new T.Vector3(c.x+Math.cos(angle)*(r+side*.055),c.y+side*.12*Math.sin(a+d*.2),c.z+Math.sin(angle)*(r+side*.055));
}
function fibres(){
 const rng=seeded(14593),positions=[],indices=[],uv=[],kind=[],seedAttr=[];
 const count=[12,28,40],steps=340;
 for(let layer=0;layer<3;layer++)for(let f=0;f<count[layer];f++){
   const seed=rng(),phase=TAU*(f+.18*(rng()-.5))/count[layer],offset=positions.length/3;
   for(let j=0;j<=steps;j++){
     const d=ENTRY+(SHAFT_LENGTH-ENTRY)*j/steps;
     for(const side of [-1,1]){
       positions.push(...fibrePoint(d,phase,layer,seed,side).toArray());
       uv.push((side+1)*.5,j/steps);kind.push(layer);seedAttr.push(seed);
     }
   }
   for(let j=0;j<steps;j++){const a=offset+j*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
 g.setAttribute("aLayer",new T.Float32BufferAttribute(kind,1));
 g.setAttribute("aSeed",new T.Float32BufferAttribute(seedAttr,1));
 g.setIndex(indices);g.computeBoundingSphere();return g;
}
const fibreVertex=`
attribute float aLayer;
attribute float aSeed;
varying vec2 vFibreUv;
varying float vLayer;
varying float vSeed;
varying vec3 vWorld;
void main(){
 vFibreUv=uv;vLayer=aLayer;vSeed=aSeed;
 vec4 p=modelMatrix*vec4(position,1.0);vWorld=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`;
const fibreFragment=`
uniform float uTime;
uniform float uTravel;
uniform float uOpen;
varying vec2 vFibreUv;
varying float vLayer;
varying float vSeed;
varying vec3 vWorld;
void main(){
 float d=-3.4+99.4*vFibreUv.y;
 float across=abs(vFibreUv.x*2.0-1.0);
 float core=exp(-across*across*mix(7.5,2.7,step(.5,vLayer)));
 float skirt=(1.0-smoothstep(.15,1.0,across));
 float packet=pow(.5+.5*cos(d*.56-uTime*.97+vSeed*6.283),9.0);
 float signal=pow(.5+.5*cos(d*.17-uTime*.38+vSeed*13.0),3.0);
 float sweep=exp(-abs(d-uTravel-8.0)*.11);
 float nearMouth=1.0-smoothstep(-1.0,8.0,d);
 float head=smoothstep(-3.4,-2.5,d);
 float tail=1.0-smoothstep(90.0,96.0,d);
 float distanceToEye=length(cameraPosition-vWorld);
 float depth=exp(-distanceToEye*.028);
 float chroma=.5+.5*sin(vSeed*13.5+d*.065);
 vec3 cyan=vec3(.055,.48,1.05),violet=vec3(.47,.15,.94);
 vec3 color=mix(cyan,violet,chroma);
 float wide=1.0-step(.5,vLayer);
 color=mix(color,vec3(.76,.91,1.16),core*packet*.55);
 float weight=mix(.42,.12,wide)*mix(1.0,.62,step(1.5,vLayer));
 float alpha=(core*weight+skirt*wide*.085)*( .58+.64*packet+.26*signal+.23*sweep+.12*nearMouth);
 gl_FragColor=vec4(color*(.82+.50*packet),alpha*depth*head*tail*uOpen);
 #include <colorspace_fragment>
}
`;
const dustVertex=`
attribute float aSeed;
attribute float aPhase;
attribute float aDepth;
uniform float uTime;
uniform float uTravel;
uniform float uPixel;
uniform float uOpen;
varying float vAlpha;
varying vec3 vColor;
void main(){
 float s=fract(aDepth+uTime*(.017+.012*aSeed));
 float d=-3.4+99.4*s;
 float k=smoothstep(0.0,13.0,d);
 float cx=k*(.88*sin(d*.115)+.34*sin(d*.24));
 float cz=k*(.75*sin(d*.093)+.25*sin(d*.21));
 float r=2.36+3.45*(1.0-smoothstep(-3.4,0.0,d))+smoothstep(0.0,9.0,d)*(.72+.38*sin(d*.205)+.20*sin(d*.46));
 float a=aPhase+1.5*(1.0-smoothstep(-3.4,3.3,d))+.105*d+.29*sin(d*.14)+.20*sin(d*.29+aSeed*6.283);
 r*=.66+.77*aSeed;
 vec3 p=vec3(cx+r*cos(a),-1.99-d,cz+r*sin(a));
 vec4 world=modelMatrix*vec4(p,1.0);
 vec4 mv=viewMatrix*world;
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp((1.1+3.1*aSeed)*uPixel*5.0/max(1.0,-mv.z),.8,5.4);
 float near=exp(-abs(d-uTravel-9.0)*.040);
 vAlpha=smoothstep(0.0,.035,s)*(1.0-smoothstep(.91,1.0,s))*(.14+.56*near)*uOpen;
 vColor=mix(vec3(.12,.58,1.0),vec3(.66,.32,1.0),aSeed);
}
`;
const dustFragment=`
varying float vAlpha;
varying vec3 vColor;
void main(){
 float r=length(gl_PointCoord-.5)*2.0;
 float a=exp(-r*r*5.8)*(1.0-smoothstep(.72,1.0,r));
 gl_FragColor=vec4(vColor,a*vAlpha);
 #include <colorspace_fragment>
}
`;
export function createMatteoShaderTunnel(parent){
 const group=new T.Group();parent.add(group);
 const uniforms={uTime:{value:0},uTravel:{value:0},uOpen:{value:0},uPixel:{value:1}};
 const mat=new T.ShaderMaterial({uniforms,vertexShader:fibreVertex,fragmentShader:fibreFragment,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const mesh=new T.Mesh(fibres(),mat);mesh.frustumCulled=false;group.add(mesh);
 const rng=seeded(8229),count=2700,seeds=[],phases=[],depths=[];
 for(let i=0;i<count;i++){seeds.push(rng());phases.push(rng()*TAU);depths.push(rng());}
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.BufferAttribute(new Float32Array(count*3),3));
 g.setAttribute("aSeed",new T.Float32BufferAttribute(seeds,1));
 g.setAttribute("aPhase",new T.Float32BufferAttribute(phases,1));
 g.setAttribute("aDepth",new T.Float32BufferAttribute(depths,1));
 const points=new T.Points(g,new T.ShaderMaterial({uniforms,vertexShader:dustVertex,fragmentShader:dustFragment,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 points.frustumCulled=false;group.add(points);
 return {group,update(time,travel,open=1,dpr=1){
   uniforms.uTime.value=time;uniforms.uTravel.value=travel;uniforms.uOpen.value=open;uniforms.uPixel.value=dpr;
 }};
}
