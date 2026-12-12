import * as T from "three";

// OXO / APERTURE. One sculptural space, not repeated tunnel rings.
// Original geometry: thick swept surfaces, an opening iris, three monumental
// folded metal wings, and a second offset layer of transparent light fins.
// Every architectural element follows the same world-space camera path.
export const SHAFT_LENGTH=108;
const ENTRY=-3.6,TAU=Math.PI*2;
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
const mix=T.MathUtils.lerp;
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function shaftCenter(d){
 const k=smooth(d/12);
 return new T.Vector3(k*(1.12*Math.sin(d*.086)+.36*Math.sin(d*.213)),-1.99-d,k*(.92*Math.sin(d*.078+.38)+.23*Math.sin(d*.19)));
}
// Compression, an enormous central gallery, then a final illuminated throat.
// No periodic repetition; the section and its scale develop over the journey.
const profile=[[-3.6,5.25],[0,2.95],[7,3.55],[17,5.75],[28,6.65],[39,4.35],[48,3.25],[62,5.65],[76,7.10],[89,5.20],[98,3.35],[108,3.05]];
function radiusAt(d){
 let i=0;
 while(i<profile.length-2&&d>profile[i+1][0])i++;
 const a=profile[i],b=profile[i+1];
 return mix(a[1],b[1],smooth((d-a[0])/(b[0]-a[0])));
}
function twistAt(d){return .077*d+.35*Math.sin(d*.11)+.16*Math.sin(d*.23);}
function wingPoint(d,t,band,layer=0,skin=0){
 const c=shaftCenter(d),f=smooth((d-2)/18);
 const phase=band*TAU/3+layer*TAU/6+twistAt(d)+.11*Math.sin(d*.18+band*2.1);
 const half=(layer?.40:.76)+.14*f*Math.sin(d*.091+band*.45);
 const a=phase+t*half;
 // Roll the actual cross-section outward at the edges: every wing is a
 // curved solid, not a flat glowing stripe on the wall.
 const crease=.24*Math.cos(t*Math.PI)+.24*t*Math.sin(d*.14+band*2.1);
 const fold=.18*Math.sin(t*TAU+d*.16+band)*Math.cos(t*Math.PI*.5);
 const r=radiusAt(d)+layer*(1.15+.16*Math.sin(d*.13))+crease+fold+.20*t*t+skin;
 return new T.Vector3(c.x+Math.cos(a)*r,c.y+.22*t*Math.sin(d*.095+band),c.z+Math.sin(a)*r);
}
function petalPoint(d,t,band,skin=0){
 const c=shaftCenter(d),f=smooth((d-ENTRY)/6.7);
 const a=band*TAU/6+(1-f)*.94+twistAt(d)*.38+t*(.49-.07*Math.sin(f*Math.PI));
 const r=radiusAt(d)+.24*(1-t*t)+.18*Math.sin(t*Math.PI+f*2.1)+.14*(1-f)+skin;
 return new T.Vector3(c.x+Math.cos(a)*r,c.y+(1-f)*.48*Math.sin(t*Math.PI*.5),c.z+Math.sin(a)*r);
}
// Indexed solid strip with two skins and four closed edges. UVs stay aligned
// on the two skins. All vertices/indices are static; only light changes.
function solidStrip(point,start,end,rows,cols,thickness){
 const positions=[],uv=[],indices=[];
 const stride=cols+1,side=(rows+1)*stride;
 for(let k=0;k<2;k++)for(let i=0;i<=rows;i++){
   const d=mix(start,end,i/rows);
   for(let j=0;j<=cols;j++){
     const t=-1+2*j/cols,p=point(d,t,k*thickness);
     positions.push(p.x,p.y,p.z);uv.push(j/cols,(d-ENTRY)/(SHAFT_LENGTH-ENTRY));
   }
 }
 const quad=(a,b,c,d,flip=false)=>{
   if(flip)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
 };
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const a=i*stride+j,b=a+1,c=a+stride,d=c+1;
   quad(a,b,c,d,true);quad(a+side,b+side,c+side,d+side);
 }
 for(let i=0;i<rows;i++){
   let a=i*stride,b=a+stride;quad(a,a+side,b,b+side);
   a+=cols;b+=cols;quad(a,a+side,b,b+side,true);
 }
 for(let j=0;j<cols;j++){
   let a=j,b=j+1;quad(a,b,a+side,b+side,true);
   a+=rows*stride;b+=rows*stride;quad(a,b,a+side,b+side);
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function edgeGeometry(point,start,end,rows,edge){
 // A narrow inlaid face following the solid surface, not a floating line.
 const pos=[],uv=[],idx=[];
 for(let i=0;i<=rows;i++){
   const d=mix(start,end,i/rows);
   for(const t of [edge-.013,edge+.013]){
     const p=point(d,t,-.018);pos.push(p.x,p.y,p.z);uv.push(t*.5+.5,(d-ENTRY)/(SHAFT_LENGTH-ENTRY));
   }
 }
 for(let i=0;i<rows;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function metalMaterial(uniforms){
 const mat=new T.MeshPhysicalMaterial({
   color:0x68819a,metalness:.76,roughness:.30,clearcoat:.71,clearcoatRoughness:.22,
   iridescence:.14,iridescenceIOR:1.41,emissive:0x040a15,emissiveIntensity:.6,
   envMapIntensity:1.08,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false
 });
 mat.onBeforeCompile=shader=>{
   shader.uniforms.uApertureTime=uniforms.time;
   shader.uniforms.uApertureTravel=uniforms.travel;
   shader.uniforms.uApertureOpen=uniforms.open;
   shader.vertexShader="varying vec2 vApertureUv;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvApertureUv=uv;");
   shader.fragmentShader="varying vec2 vApertureUv;\nuniform float uApertureTime;\nuniform float uApertureTravel;\nuniform float uApertureOpen;\n"+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",[
     "#include <color_fragment>",
     "float oxoD=-3.6+vApertureUv.y*111.6;",
     "float oxoU=vApertureUv.x;",
     "float oxoEdge=pow(abs(oxoU*2.0-1.0),11.0);",
     "float oxoGrain=.5+.5*sin(oxoD*71.0+oxoU*18.0+sin(oxoU*30.0)*.35);",
     "float oxoSilk=.5+.5*cos(oxoU*6.2831853+oxoD*.065);",
     "float oxoChroma=smoothstep(.15,.88,.5+.5*sin(oxoD*.076-oxoU*1.5));",
     "vec3 oxoMetal=mix(vec3(.036,.073,.12),vec3(.16,.23,.32),oxoSilk);",
     "oxoMetal=mix(oxoMetal,vec3(.15,.095,.23),oxoChroma*.44);",
     "diffuseColor.rgb=oxoMetal*(.93+.07*oxoGrain)+vec3(.08,.14,.18)*oxoEdge;"
   ].join("\n"));
   shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>",[
     "#include <roughnessmap_fragment>",
     "roughnessFactor=clamp(roughnessFactor+.065*oxoGrain+.12*(1.0-oxoSilk)-.075*oxoEdge,.21,.49);"
   ].join("\n"));
   shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",[
     "#include <emissivemap_fragment>",
     "float oxoSweep=exp(-abs(oxoD-uApertureTravel-7.5)*.13);",
     "float oxoFlow=pow(.5+.5*cos(oxoD*.34-uApertureTime*.63+oxoU*2.0),6.0);",
     "float oxoInlay=exp(-pow((oxoU-.12)*43.0,2.0))+exp(-pow((oxoU-.88)*43.0,2.0));",
     "vec3 oxoLight=mix(vec3(.055,.46,.85),vec3(.40,.16,.76),oxoChroma);",
     "totalEmissiveRadiance+=oxoLight*(.045+.12*oxoSweep+.12*oxoSilk*oxoSweep+oxoEdge*.07+oxoInlay*(.06+.20*oxoFlow))*uApertureOpen;"
   ].join("\n"));
 };
 mat.customProgramCacheKey=()=>"oxo-aperture-metal-v1";
 return mat;
}
const surfaceVertex=[
 "varying vec2 vUv;varying vec3 vWorld;varying vec3 vNormal;",
 "void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.0);vWorld=p.xyz;vNormal=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}"
].join("\n");
const glassFragment=[
 "uniform float uTime;uniform float uTravel;uniform float uOpen;",
 "varying vec2 vUv;varying vec3 vWorld;varying vec3 vNormal;",
 "void main(){",
 " float d=-3.6+vUv.y*111.6;float u=vUv.x;vec3 eye=normalize(cameraPosition-vWorld);",
 " float f=pow(1.0-clamp(abs(dot(normalize(vNormal),eye)),0.0,1.0),2.3);",
 " float edge=pow(abs(2.0*u-1.0),13.0);",
 " float fold=pow(.5+.5*cos(u*6.2831853+d*.052),3.0);",
 " float beam=exp(-pow((d-uTravel-9.0)*.12,2.0));",
 " float light=pow(.5+.5*sin(d*.31-uTime*.62+u*2.0),4.0);",
 " float colorMix=.5+.5*sin(d*.068+u);",
 " vec3 tint=mix(vec3(.055,.35,.60),vec3(.32,.13,.53),colorMix);",
 " vec3 color=tint*(.48+.85*f+.35*light+.52*beam)+vec3(.24,.43,.58)*edge;",
 " float alpha=(.035+.16*f+.19*edge+.09*fold+.085*beam)*uOpen;",
 " gl_FragColor=vec4(color,alpha);",
 " #include <colorspace_fragment>",
 "}"
].join("\n");
const inlayFragment=[
 "uniform float uTime;uniform float uTravel;uniform float uOpen;",
 "varying vec2 vUv;varying vec3 vWorld;varying vec3 vNormal;",
 "void main(){",
 " float d=-3.6+vUv.y*111.6;float wave=pow(.5+.5*cos(d*.43-uTime*.76),7.0);",
 " float near=exp(-abs(d-uTravel-8.0)*.055);",
 " vec3 c=mix(vec3(.12,.61,1.12),vec3(.53,.24,.92),.5+.5*sin(d*.079));",
 " gl_FragColor=vec4(c*(.40+.60*wave),(.19+.41*wave+.19*near)*uOpen);",
 " #include <colorspace_fragment>",
 "}"
].join("\n");
const dustVertex=[
 "attribute float aSeed;uniform float uTime;uniform float uOpen;uniform float uPixel;",
 "varying float vAlpha;varying vec3 vTint;",
 "void main(){",
 " vec3 p=position;p.x+=.12*sin(uTime*.21+aSeed*17.0);p.z+=.09*cos(uTime*.18+aSeed*19.0);",
 " vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;",
 " gl_PointSize=clamp((.9+1.6*aSeed)*uPixel*6.0/max(1.0,-mv.z),.75,3.1);",
 " float near=exp(-max(0.0,-mv.z)*.035);",
 " vAlpha=(.15+.22*aSeed)*near*uOpen;",
 " vTint=mix(vec3(.12,.40,.65),vec3(.60,.54,.73),aSeed);",
 "}"
].join("\n");
const dustFragment=[
 "varying float vAlpha;varying vec3 vTint;",
 "void main(){float r=length(gl_PointCoord-.5)*2.0;float a=exp(-r*r*5.0)*(1.0-smoothstep(.65,1.0,r));gl_FragColor=vec4(vTint,a*vAlpha);",
 "#include <colorspace_fragment>",
 "}"
].join("\n");
export function createMatteoShaderTunnel(parent){
 const group=new T.Group();parent.add(group);
 const uniforms={time:{value:0},travel:{value:0},open:{value:0}};
 const optical={uTime:uniforms.time,uTravel:uniforms.travel,uOpen:uniforms.open,uPixel:{value:1}};
 const metal=metalMaterial(uniforms);
 const glass=new T.ShaderMaterial({uniforms:optical,vertexShader:surfaceVertex,fragmentShader:glassFragment,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.NormalBlending,toneMapped:false});
 const inlay=new T.ShaderMaterial({uniforms:optical,vertexShader:surfaceVertex,fragmentShader:inlayFragment,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
 const mobile=typeof window!=="undefined"&&window.innerWidth<900;
 const petals=new T.Group();group.add(petals);
 // The six sculpted petals rotate open around the actual centre of the
 // entrance. Their profile joins the first wings in depth, not a CSS overlay.
 for(let i=0;i<6;i++){
   const leaf=new T.Group();petals.add(leaf);
   const p=(d,t,k)=>petalPoint(d,t,0,k);
   leaf.add(new T.Mesh(solidStrip(p,ENTRY,3.1,mobile?24:40,18,.125),metal));
   leaf.add(new T.Mesh(edgeGeometry(p,ENTRY,3.1,40,.90),inlay));
   leaf.rotation.y=-i*TAU/6;
 }
 const rows=mobile?220:350,cols=mobile?16:24;
 for(let i=0;i<3;i++){
   const p=(d,t,k)=>wingPoint(d,t,i,0,k);
   group.add(new T.Mesh(solidStrip(p,1.9,SHAFT_LENGTH,rows,cols,.19),metal));
   group.add(new T.Mesh(edgeGeometry(p,1.9,SHAFT_LENGTH,rows,-.86),inlay));
   group.add(new T.Mesh(edgeGeometry(p,1.9,SHAFT_LENGTH,rows,.86),inlay));
   const q=(d,t,k)=>wingPoint(d,t,i,1,k);
   const fin=new T.Mesh(solidStrip(q,5.5,SHAFT_LENGTH-2,Math.floor(rows*.8),Math.floor(cols*.75),.055),glass);
   group.add(fin);
 }
 // Widely spaced depth particles occupy the open void around the sculpture.
 const rng=seeded(901732),count=mobile?650:1350,positions=[],seeds=[];
 for(let i=0;i<count;i++){
   const d=ENTRY+(SHAFT_LENGTH-ENTRY)*rng(),c=shaftCenter(d),a=rng()*TAU;
   const r=radiusAt(d)*(.72+.62*rng());
   positions.push(c.x+r*Math.cos(a),c.y,c.z+r*Math.sin(a));seeds.push(rng());
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setAttribute("aSeed",new T.Float32BufferAttribute(seeds,1));
 group.add(new T.Points(g,new T.ShaderMaterial({uniforms:optical,vertexShader:dustVertex,fragmentShader:dustFragment,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})));
 // Two actual light sources travel in front of the camera and reveal
 // different faces of the solid wings. Zero intensity outside the descent.
 const ice=new T.PointLight(0x7bcfff,0,24,2),amethyst=new T.PointLight(0xa58aff,0,23,2);
 group.add(ice,amethyst);
 return {group,update(time,travel,open=1,dpr=1){
   const reveal=smooth(open);
   uniforms.time.value=time;uniforms.travel.value=travel;uniforms.open.value=reveal;optical.uPixel.value=dpr;
   metal.opacity=reveal;metal.depthWrite=reveal>.80;
   petals.children.forEach((leaf,i)=>{
     const turn=(1-reveal)*.44;
     leaf.rotation.y=-i*TAU/6+turn;
     const expand=.87+.13*reveal;leaf.scale.set(expand,1,expand);
   });
   const d=Math.min(SHAFT_LENGTH-2,travel+8.8),c=shaftCenter(d),a=twistAt(d)+.5;
   ice.position.set(c.x+1.42*Math.cos(a),c.y,c.z+1.42*Math.sin(a));
   const e=shaftCenter(Math.min(SHAFT_LENGTH-2,travel+15.0));
   amethyst.position.set(e.x-1.6*Math.cos(a),e.y,e.z-1.6*Math.sin(a));
   ice.intensity=reveal*(58+9*Math.sin(time*.4));amethyst.intensity=reveal*47;
 }};
}
