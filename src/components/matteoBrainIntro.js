import * as T from "three";
// OXO / anatomical assembly. Every particle converges to an actual sampled
// point of the existing brain geometry, without external assets or textures.
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const vertexShader=`
attribute vec3 aOrigin;
attribute float aDelay;
attribute float aSeed;
attribute vec3 aTint;
uniform float uIntro;
uniform float uPixel;
varying vec3 vTint;
varying float vAlpha;
void main(){
 float t=clamp((uIntro-aDelay)/.68,0.0,1.0);
 float e=t*t*(3.0-2.0*t);
 vec3 p=mix(aOrigin,position,e);
 // The curved trajectory disappears exactly as each particle reaches its point.
 float arc=sin(t*3.14159265);
 float twist=(aSeed-.5)*1.28*arc;
 float c=cos(twist),s=sin(twist);
 p.xz=mat2(c,-s,s,c)*p.xz;
 p.y+=arc*.52*sin(aSeed*18.0);
 p.xz*=1.0+.24*sin(t*3.14159265);
 vec4 mv=modelViewMatrix*vec4(p,1.0);
 gl_Position=projectionMatrix*mv;
 float shimmer=.66+.34*sin(aSeed*87.0+uIntro*15.0);
 gl_PointSize=clamp((1.1+2.6*aSeed)*uPixel*6.0/max(1.0,-mv.z),1.0,5.5);
 float birth=smoothstep(0.0,.13,uIntro);
 float handoff=1.0-smoothstep(.72,1.0,uIntro);
 vAlpha=birth*handoff*(.31+.52*shimmer);
 vTint=mix(vec3(.20,.53,.85),vec3(.85,.94,.98),aSeed*.79);
}
`;
const fragmentShader=`
varying vec3 vTint;
varying float vAlpha;
void main(){
 float d=length(gl_PointCoord-.5)*2.0;
 float glow=exp(-d*d*5.5)*(1.0-smoothstep(.70,1.0,d));
 float core=1.0-smoothstep(.04,.40,d);
 gl_FragColor=vec4(vTint*(.85+.65*core),glow*vAlpha);
 #include <colorspace_fragment>
}
`;
export function createMatteoBrainIntro(parent,surface){
 const source=surface.geometry.getAttribute("position"),color=surface.geometry.getAttribute("color");
 const rng=seeded(28121991),count=source.count;
 const initial=new Float32Array(count*3),delay=new Float32Array(count),seed=new Float32Array(count);
 for(let i=0;i<count;i++){
   const x=source.getX(i),y=source.getY(i),z=source.getZ(i),a=rng()*Math.PI*2;
   const r=.55+1.50*Math.pow(rng(),.65),h=(rng()-.5)*2.5;
   // A narrow luminous field stretches into a spatial point cloud, then
   // folds inward from the upper cortex towards the stem.
   initial.set([Math.cos(a)*r*.83+.24*x,h*.34+.32*y,Math.sin(a)*r*.77+.18*z],i*3);
   delay[i]=Math.max(0,Math.min(.24,.13*(1-y/1.5)*.5+rng()*.10));
   seed[i]=rng();
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute("position",source.clone());
 geo.setAttribute("aTint",color.clone());
 geo.setAttribute("aOrigin",new T.BufferAttribute(initial,3));
 geo.setAttribute("aDelay",new T.BufferAttribute(delay,1));
 geo.setAttribute("aSeed",new T.BufferAttribute(seed,1));
 const uniforms={uIntro:{value:0},uPixel:{value:1}};
 const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const cloud=new T.Points(geo,mat);cloud.frustumCulled=false;cloud.renderOrder=8;parent.add(cloud);
 return {update(progress,dpr){uniforms.uIntro.value=progress;uniforms.uPixel.value=dpr;cloud.visible=progress<.999;}};
}
