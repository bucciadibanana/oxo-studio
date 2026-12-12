import * as T from "three";
// OXO / CORTEX SPECTRUM. Surface points, true cross-sections of the MRI,
// and artistic inner fibre arcs. Not a medical connectivity model.
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const pointVertex=`
attribute float aSeed;
attribute vec3 aTint;
uniform float uTime;
uniform float uScan;
uniform float uDigital;
uniform float uSpread;
uniform float uAlpha;
uniform float uPixel;
varying vec3 vColor;
varying float vAlpha;
void main(){
 float wave=.5+.5*sin(position.y*9.0+position.z*5.0-uTime*2.0+aSeed*5.0);
 float front=exp(-abs(position.y-uScan)*17.0);
 vec3 p=position*(1.005+uSpread*(.07+.20*aSeed));
 p+=normalize(position+vec3(.0001))*uSpread*.055*sin(aSeed*29.0+uTime*.6);
 vec4 mv=modelViewMatrix*vec4(p,1.0);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp((1.3+1.75*aSeed+front*2.3)*uPixel*5.0/max(1.0,-mv.z),1.0,7.0);
 vColor=mix(vec3(.24,.46,.59),vec3(.86,.93,.95),front*.70);
 vAlpha=uAlpha*(.015+uDigital*(.08+.22*wave)+uSpread*.11+front*.58);
}
`;
const pointFragment=`
varying vec3 vColor;
varying float vAlpha;
void main(){
 float r=length(gl_PointCoord-.5)*2.0;
 float a=exp(-r*r*5.0)*(1.0-smoothstep(.75,1.0,r));
 gl_FragColor=vec4(vColor*(1.0+.45*vAlpha),a*vAlpha);
 #include <colorspace_fragment>
}
`;
const sectionVertex=`
uniform float uScan;
uniform float uDigital;
uniform float uAlpha;
varying float vAlpha;
varying vec3 vColor;
void main(){
 float front=exp(-abs(position.y-uScan)*12.0);
 vAlpha=uAlpha*uDigital*(.07+.82*front);
 vColor=mix(vec3(.12,.45,.95),vec3(.78,.95,1.0),front);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.008,1.0);
}
`;
const fibreVertex=`
attribute float aT;
attribute float aPhase;
uniform float uTime;
uniform float uDigital;
uniform float uSpread;
uniform float uAlpha;
varying float vAlpha;
varying vec3 vColor;
void main(){
 float pulse=pow(.5+.5*cos(aT*10.0-uTime*2.2+aPhase),8.0);
 vAlpha=uAlpha*max(uDigital,uSpread*.9)*(.045+.48*pulse);
 vColor=mix(vec3(.22,.49,.63),vec3(.57,.65,.71),.5+.5*sin(aPhase));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.0+.12*uSpread),1.0);
}
`;
const lineFragment=`
varying float vAlpha;
varying vec3 vColor;
void main(){
 gl_FragColor=vec4(vColor,vAlpha);
 #include <colorspace_fragment>
}
`;
function sections(geo){
 if(!geo?.index)return null;
 const p=geo.attributes.position,idx=geo.index;
 geo.computeBoundingBox();const low=geo.boundingBox.min.y,high=geo.boundingBox.max.y;
 const levels=Array.from({length:15},(_,i)=>low+(high-low)*(i+1)/16),segments=[];
 for(let i=0;i<idx.count;i+=3){
   const verts=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)].map(j=>[p.getX(j),p.getY(j),p.getZ(j)]);
   const min=Math.min(...verts.map(v=>v[1])),max=Math.max(...verts.map(v=>v[1]));
   if(max-min<1e-8)continue;
   for(const y of levels){
     if(y<=min||y>=max)continue;
     const hits=[];
     for(let j=0;j<3;j++){
       const a=verts[j],b=verts[(j+1)%3];
       if((a[1]>y)===(b[1]>y))continue;
       const t=(y-a[1])/(b[1]-a[1]);
       hits.push(a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t);
     }
     if(hits.length===6)segments.push(...hits);
   }
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(segments,3));return g;
}
function innerFibres(paths){
 const rng=seeded(2123),positions=[],distances=[],phases=[];
 for(let i=0;i<Math.min(160,paths.length);i++){
   const [a,b]=paths[Math.floor(i*paths.length/Math.min(160,paths.length))],phase=rng()*Math.PI*2;
   const control=a.clone().add(b).multiplyScalar(.22+.13*rng());
   control.y-=.11*Math.sin(phase);
   const curve=new T.QuadraticBezierCurve3(a,control,b);
   for(let j=0;j<18;j++){
     for(const t of [j/18,(j+1)/18]){
       positions.push(...curve.getPoint(t).toArray());distances.push(t);phases.push(phase);
     }
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setAttribute("aT",new T.Float32BufferAttribute(distances,1));g.setAttribute("aPhase",new T.Float32BufferAttribute(phases,1));return g;
}
export function createCortexSpectrum(parent,cloud,mri,paths){
 const source=cloud.geometry.attributes.position,col=cloud.geometry.attributes.color,rng=seeded(2982);
 const g=new T.BufferGeometry(),seeds=Float32Array.from({length:source.count},()=>rng());
 g.setAttribute("position",source.clone());g.setAttribute("aTint",col.clone());g.setAttribute("aSeed",new T.BufferAttribute(seeds,1));
 const uniforms={uTime:{value:0},uScan:{value:-2},uDigital:{value:0},uSpread:{value:0},uAlpha:{value:0},uPixel:{value:1}};
 const make=(vertexShader,fragmentShader)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const group=new T.Group();parent.add(group);
 const pts=new T.Points(g,make(pointVertex,pointFragment));pts.frustumCulled=false;pts.renderOrder=8;group.add(pts);
 const sliced=sections(mri);
 if(sliced){const line=new T.LineSegments(sliced,make(sectionVertex,lineFragment));line.renderOrder=8;group.add(line);}
 const fibres=new T.LineSegments(innerFibres(paths),make(fibreVertex,lineFragment));fibres.renderOrder=8;group.add(fibres);
 return {update(time,scan,digital,spread,alpha,dpr){
   group.visible=alpha>.002;
   uniforms.uTime.value=time;uniforms.uScan.value=scan;uniforms.uDigital.value=digital;uniforms.uSpread.value=spread;uniforms.uAlpha.value=alpha;uniforms.uPixel.value=dpr;
 }};
}
