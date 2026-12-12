import * as T from "three";

// OXO / anatomical scan study. Use the actual indexed MRI-derived surface.
// There is no procedural cortex, no decorative wiring, and no glass shell.
// The only artistic additions are lighting, scan timing and surface sampling.
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}

function sampleAnatomy(geometry,count){
 const p=geometry.attributes.position,n=geometry.attributes.normal,c=geometry.attributes.aOxoCavity,idx=geometry.index;
 if(!p||!n||!idx||idx.count%3!==0)throw Error("Invalid anatomical mesh");
 const triangles=idx.count/3,cdf=new Float64Array(triangles);
 let area=0;
 for(let i=0;i<triangles;i++){
   const a=idx.getX(i*3),b=idx.getX(i*3+1),d=idx.getX(i*3+2);
   const ux=p.getX(b)-p.getX(a),uy=p.getY(b)-p.getY(a),uz=p.getZ(b)-p.getZ(a);
   const vx=p.getX(d)-p.getX(a),vy=p.getY(d)-p.getY(a),vz=p.getZ(d)-p.getZ(a);
   area+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)*.5;
   cdf[i]=area;
 }
 if(!(area>0)||!Number.isFinite(area))throw Error("Empty anatomical mesh");
 const rng=seeded(28121991);
 const positions=new Float32Array(count*3),normals=new Float32Array(count*3),cavity=new Float32Array(count),seeds=new Float32Array(count);
 for(let i=0;i<count;i++){
   const value=rng()*area;
   let lo=0,hi=triangles-1;
   while(lo<hi){const mid=(lo+hi)>>1;if(cdf[mid]<=value)lo=mid+1;else hi=mid;}
   const a=idx.getX(lo*3),b=idx.getX(lo*3+1),d=idx.getX(lo*3+2);
   let u=rng(),v=rng();if(u+v>1){u=1-u;v=1-v;}
   const w=1-u-v;
   const mix=(attr,k)=>attr[k](a)*w+attr[k](b)*u+attr[k](d)*v;
   let nx=mix(n,"getX"),ny=mix(n,"getY"),nz=mix(n,"getZ");
   const len=Math.hypot(nx,ny,nz)||1;nx/=len;ny/=len;nz/=len;
   // A tiny outward bias prevents coplanar depth fighting with the surface.
   positions.set([mix(p,"getX")+.0018*nx,mix(p,"getY")+.0018*ny,mix(p,"getZ")+.0018*nz],i*3);
   normals.set([nx,ny,nz],i*3);
   cavity[i]=c?unit(mix(c,"getX")):.5;seeds[i]=rng();
 }
 return {positions,normals,cavity,seeds,area};
}
function matteSurface(geometry,uniforms){
 const c=geometry.attributes.aOxoCavity,p=geometry.attributes.position;
 const colors=new Float32Array(p.count*3),shadow=new T.Color("#59646b"),mid=new T.Color("#aeb6b8"),light=new T.Color("#c1c5c1"),tint=new T.Color();
 for(let i=0;i<p.count;i++){
   const crease=unit(c?c.getX(i):.5);
   // Only the measured curvature proxy controls the tonal variations.
   tint.copy(shadow).lerp(mid,1-smooth((crease-.34)/.48)).lerp(light,.12*(1-crease));
   colors.set([tint.r,tint.g,tint.b],i*3);
 }
 geometry.setAttribute("color",new T.BufferAttribute(colors,3));
 const mat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:0,roughness:.88,envMapIntensity:.30,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
   shader.uniforms.uAnatomyReveal=uniforms.reveal;
   shader.uniforms.uAnatomyExit=uniforms.exit;
   shader.uniforms.uAnatomyScan=uniforms.scan;
   shader.vertexShader="varying float vAnatomyY;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvAnatomyY=position.y;");
   shader.fragmentShader="varying float vAnatomyY;\nuniform float uAnatomyReveal;\nuniform float uAnatomyExit;\nuniform float uAnatomyScan;\n"+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",[
     "#include <color_fragment>",
     "float cutTop=mix(1.59,-1.59,uAnatomyReveal);",
     "float cutBottom=mix(-1.59,1.59,uAnatomyExit);",
     "if(vAnatomyY<max(cutTop,cutBottom))discard;",
     // The solid depth-writing shell darkens beneath the scan rather than
     // becoming transparent. Posterior points cannot shine through it.
     "diffuseColor.rgb*=mix(1.0,.075,uAnatomyScan);"
   ].join("\n"));
 };
 mat.customProgramCacheKey=()=>"oxo-anatomical-matte-v1";
 return mat;
}
const pointVertex=[
 "attribute vec3 aScanNormal;attribute float aCavity;attribute float aSeed;",
 "uniform float uReveal;uniform float uExit;uniform float uDensity;uniform float uHeight;uniform float uDiameter;",
 "varying vec3 vTint;varying float vShow;",
 "void main(){",
 " vec4 mv=modelViewMatrix*vec4(position,1.0);",
 " gl_Position=projectionMatrix*mv;",
 " float scale=length(modelViewMatrix[0].xyz);",
 " gl_PointSize=clamp(uDiameter*scale*projectionMatrix[1][1]*uHeight*.5/max(.1,-mv.z),.85,3.8);",
 " float upper=mix(1.59,-1.59,uReveal);",
 " float lower=mix(-1.59,1.59,uExit);",
 " vShow=step(max(upper,lower),position.y)*step(aSeed,uDensity);",
 " vec3 normalView=normalize(normalMatrix*aScanNormal+vec3(.00001));",
 " vec3 l=normalize(vec3(-.48,.76,.55));",
 " float facing=clamp(dot(normalView,l),0.0,1.0);",
 " float contour=pow(1.0-clamp(abs(normalView.z),0.0,1.0),2.0);",
 " float occlusion=1.0-.65*smoothstep(.42,.88,aCavity);",
 " float shade=(.25+.68*facing+.07*contour)*occlusion;",
 " float scanEdge=exp(-abs(position.y-upper)*23.0)*(1.0-uReveal);",
 " vTint=mix(vec3(.085,.12,.15),vec3(.60,.71,.76),shade);",
 " vTint=mix(vTint,vec3(.62,.79,.87),scanEdge*.46);",
 " if(vShow<.5)gl_PointSize=1.0;",
 "}"
].join("\n");
const pointFragment=[
 "varying vec3 vTint;varying float vShow;",
 "void main(){",
 " if(vShow<.5||length(gl_PointCoord-.5)>.49)discard;",
 " gl_FragColor=vec4(vTint,1.0);",
 " #include <colorspace_fragment>",
 "}"
].join("\n");

export function createAnatomicalBrain(parent,geometry,compact){
 if(!geometry)throw Error("Original MRI model required");
 const rig=new T.Group(),brain=new T.Group();parent.add(rig);rig.add(brain);
 const uniforms={reveal:{value:0},exit:{value:0},scan:{value:0}};
 const surface=new T.Mesh(geometry,matteSurface(geometry,uniforms));surface.renderOrder=2;brain.add(surface);
 const count=compact?80000:180000;
 const sampled=sampleAnatomy(geometry,count),g=new T.BufferGeometry();
 g.setAttribute("position",new T.BufferAttribute(sampled.positions,3));
 g.setAttribute("aScanNormal",new T.BufferAttribute(sampled.normals,3));
 g.setAttribute("aCavity",new T.BufferAttribute(sampled.cavity,1));
 g.setAttribute("aSeed",new T.BufferAttribute(sampled.seeds,1));
 g.computeBoundingSphere();
 const optical={uReveal:{value:0},uExit:{value:0},uDensity:{value:0},uHeight:{value:720},uDiameter:{value:.0085}};
 const cloud=new T.Points(g,new T.ShaderMaterial({uniforms:optical,vertexShader:pointVertex,fragmentShader:pointFragment,transparent:false,depthWrite:true,depthTest:true,toneMapped:false}));
 cloud.renderOrder=4;brain.add(cloud);
 return {rig,brain,cloud,update({intro,progress,digital,departure,pixelHeight,compact}){
   const exit=unit(1-departure),surfaceReveal=smooth((intro-.23)/.77),pointReveal=smooth((intro-.025)/.77);
   const introScan=1-smooth((intro-.60)/.39);
   const transferScan=smooth((progress-.218)/.105);
   const scan=unit(Math.max(introScan,digital,transferScan*.97));
   // Solid anatomy at the first chapter; a full shaded scan in the second;
   // then gradually transfer the same scanned surface into the entrance.
   uniforms.reveal.value=surfaceReveal;uniforms.exit.value=smooth(exit);uniforms.scan.value=scan;
   optical.uReveal.value=pointReveal;optical.uExit.value=smooth(unit((exit-.06)/.94));
   optical.uDensity.value=scan;
   optical.uHeight.value=pixelHeight;
   optical.uDiameter.value=compact?.0125:.0085;
   g.setDrawRange(0,compact?Math.min(80000,count):count);
   surface.visible=surfaceReveal>.001&&exit<.999;
   cloud.visible=pointReveal>.001&&scan>.004&&exit<.999;
 }};
}
