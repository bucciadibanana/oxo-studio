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
 float t=clamp((uIntro-aDelay)/.44,0.0,1.0);
 float e=t*t*(3.0-2.0*t);
 vec3 p=mix(aOrigin,position,e);
 // The curved trajectory disappears exactly as each particle reaches its point.
 float arc=sin(t*3.14159265);
 float twist=(aSeed-.5)*.24*arc;
 float c=cos(twist),s=sin(twist);
 p.xz=mat2(c,-s,s,c)*p.xz;
 p.y+=arc*.15*sin(aSeed*18.0);
 p.xz*=1.0+.07*sin(t*3.14159265);
 vec4 mv=modelViewMatrix*vec4(p,1.0);
 gl_Position=projectionMatrix*mv;
 float shimmer=.66+.34*sin(aSeed*87.0+uIntro*15.0);
 gl_PointSize=clamp((.9+1.5*aSeed)*uPixel*6.0/max(1.0,-mv.z),.85,3.5);
 float birth=smoothstep(0.0,.10,uIntro)*smoothstep(aDelay-.055,aDelay+.055,uIntro);
 float scan=smoothstep(.06,.94,uIntro);
 float height=mix(1.59,-1.59,scan);
 float uncovered=1.0-smoothstep(height-.10,height+.11,position.y);
 float handoff=(1.0-smoothstep(.91,1.0,uIntro))*mix(.16,1.0,uncovered);
 vAlpha=birth*handoff*(.28+.51*shimmer);
 vTint=mix(vec3(.28,.44,.55),vec3(.77,.87,.94),aSeed*.79);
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
   const r=.17+.40*rng(),h=(rng()-.5)*.35;
   // Start close to the anatomical surface and progress from cortex to
   // stem. This keeps the silhouette legible throughout the scan.
   initial.set([x*1.16+Math.cos(a)*r,y*1.07+h,z*1.16+Math.sin(a)*r],i*3);
   delay[i]=Math.max(0,Math.min(.43,.36*(1-y/1.50)*.5+rng()*.065));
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
