import * as T from "three";
// OXO / neural observatory. A real, lightweight spatial set, with procedural
// optical surfaces, atmospheric layers and a few semantic glass exhibits.
// The original reference image is NOT used as a texture.
const TAU=Math.PI*2;
const unit=x=>Math.max(0,Math.min(1,x));
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const noiseGLSL = [
 "float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
 "float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);}",
 "float fbm(vec2 p){return .57*noise2(p)+.28*noise2(p*2.03+11.0)+.10*noise2(p*4.11+5.0)+.05*noise2(p*8.15);}"
].join("\n");
const vertexWorld = [
 "varying vec3 vWorld; varying vec2 vUv;",
 "void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.0);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}"
].join("\n");
const floorFragment = [
 "uniform float uAlpha; uniform float uTime; varying vec3 vWorld; varying vec2 vUv;",
 noiseGLSL,
 "void main(){",
 "vec2 p=vWorld.xz;float dist=length(p);float fade=1.0-smoothstep(7.0,22.0,dist);",
 "vec2 g=abs(fract(p*.82-.5)-.5)/max(fwidth(p*.82),vec2(.0001));",
 "float grid=1.0-min(min(g.x,g.y),1.0);",
 "float falloff=exp(-dist*dist*.075);float spot=exp(-dot(p,p)*.57);",
 "float contact=exp(-dot(p,p)*2.6);float rings=exp(-pow((dist-1.72)*90.0,2.0));",
 "vec3 base=vec3(.008,.015,.025)+vec3(.023,.055,.086)*falloff;",
 "vec3 tint=mix(vec3(.10,.43,.65),vec3(.35,.19,.61),.5+.5*cos(atan(p.y,p.x)));",
 "vec3 col=base+tint*(grid*.062*fade+spot*.14+rings*.22);",
 "col*=1.0-contact*.50;col+=tint*exp(-dot(p,p)*7.0)*.20;",
 "col+=vec3(.014,.025,.039)*fbm(p*.75+uTime*.023)*falloff;",
 "gl_FragColor=vec4(col,fade*uAlpha*.99);",
 "#include <tonemapping_fragment>",
 "#include <colorspace_fragment>",
 "}"
].join("\n");
const hazeVertex=[
 "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
].join("\n");
const hazeFragment=[
 "uniform float uTime;uniform float uAlpha;uniform float uSeed;uniform vec3 uTint;uniform float uBeam;varying vec2 vUv;",
 noiseGLSL,
 "void main(){",
 "vec2 q=vUv*2.0-1.0;float r=dot(q,q);",
 "float envelope=exp(-r*3.4)*(1.0-smoothstep(.72,1.0,r));",
 "float fog=fbm(q*vec2(2.8,3.8)+vec2(uTime*.046,uSeed*9.0));",
 "float folds=fbm(q*vec2(5.3,2.1)+fog*1.6+uSeed*3.0);",
 "float shaft=exp(-pow((q.x+.38*q.y)*4.6,2.0))*(1.0-smoothstep(.60,1.0,abs(q.y)));",
 "float alpha=mix(envelope*(.30+.70*pow(folds,1.7)),shaft*.42*envelope,uBeam);",
 "gl_FragColor=vec4(uTint,alpha*uAlpha);",
 "#include <colorspace_fragment>",
 "}"
].join("\n");
const streamVertex=[
 "attribute float aSeed;attribute float aPhase;attribute float aWidth;uniform float uTime;uniform float uAlpha;uniform float uDpr;uniform float uMode;",
 "varying float vAlpha;varying vec3 vColor;",
 "void main(){",
 "float a=aPhase+uTime*(.075+.05*aSeed);",
 "float r=2.28+aWidth*.78+.11*sin(a*3.0+aSeed*11.0);",
 "vec3 p=vec3(cos(a)*r,-.15+sin(a*1.0)*.70+aWidth*.30,sin(a)*r*.69);",
 "p.y+=.21*sin(a*2.4+uTime*.30);p.x+=.12*sin(a*3.0);",
 "vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;",
 "gl_PointSize=clamp((.9+1.65*aSeed)*uDpr*6.0/max(1.0,-mv.z),.8,4.0);",
 "float glint=pow(.5+.5*cos(a*4.0-uTime*.73),4.0);",
 "vColor=mix(vec3(.12,.49,.82),vec3(.43,.23,.78),.5+.5*sin(a*1.4+uMode));",
 "vAlpha=uAlpha*(.14+.27*aSeed+.26*glint);",
 "}"
].join("\n");
const streamFragment=[
 "varying float vAlpha;varying vec3 vColor;",
 "void main(){float r=length(gl_PointCoord-.5)*2.0;float a=exp(-r*r*5.0)*(1.0-smoothstep(.65,1.0,r));gl_FragColor=vec4(vColor,a*vAlpha);",
 "#include <colorspace_fragment>",
 "}"
].join("\n");
function makeStream(parent){
 const rng=seeded(9128),n=2200,positions=new Float32Array(n*3),phases=[],widths=[],seeds=[];
 for(let i=0;i<n;i++){
   const a=rng()*TAU;phases.push(a);widths.push((rng()+rng()-1)*.86);seeds.push(rng());
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.BufferAttribute(positions,3));
 g.setAttribute("aPhase",new T.Float32BufferAttribute(phases,1));
 g.setAttribute("aWidth",new T.Float32BufferAttribute(widths,1));
 g.setAttribute("aSeed",new T.Float32BufferAttribute(seeds,1));
 const uniforms={uTime:{value:0},uAlpha:{value:0},uDpr:{value:1},uMode:{value:0}};
 const mat=new T.ShaderMaterial({vertexShader:streamVertex,fragmentShader:streamFragment,uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const obj=new T.Points(g,mat);obj.frustumCulled=false;parent.add(obj);
 return {obj,uniforms};
}
function thinLine(g,points,color,opacity=.4,loop=false){
 const geo=new T.BufferGeometry().setFromPoints(points),mat=new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const obj=loop?new T.LineLoop(geo,mat):new T.Line(geo,mat);g.add(obj);return obj;
}
function ellipse(g,rx,rz,y,matColor,opacity,start=0,end=TAU){
 const pts=Array.from({length:161},(_,i)=>{const a=start+(end-start)*i/160;return new T.Vector3(rx*Math.cos(a),y,rz*Math.sin(a));});
 return thinLine(g,pts,matColor,opacity);
}
function frame(g,w,h,depth=0){
 const pts=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(p=>new T.Vector3(p[0],p[1],depth));
 return thinLine(g,pts,0x71a1b6,.14,true);
}
function panelTexture(kind){
 const c=document.createElement("canvas");c.width=768;c.height=304;const x=c.getContext("2d");
 x.clearRect(0,0,c.width,c.height);
 const grad=x.createLinearGradient(0,0,c.width,c.height);
 grad.addColorStop(0,"rgba(22,51,74,.86)");grad.addColorStop(1,"rgba(6,19,32,.64)");
 x.fillStyle=grad;x.strokeStyle="rgba(116,188,216,.44)";x.lineWidth=2;
 x.beginPath();x.roundRect(2,2,c.width-4,c.height-4,17);x.fill();x.stroke();
 x.strokeStyle="rgba(137,217,248,.85)";x.lineWidth=3.5;
 const path=(pts)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();};
 if(kind===0){
   for(let i=0;i<3;i++){x.strokeRect(48+i*12,56+i*14,94,126);}
   for(let j=0;j<4;j++)path([[84,112+j*15],[151-(j%2)*12,112+j*15]]);
 }else if(kind===1){
   x.font="500 104px monospace";x.fillStyle="#a5d9ec";x.fillText("{ }",34,174);
 }else if(kind===2){
   path([[108,58],[160,78],[150,144],[108,189],[66,144],[56,78],[108,58]]);
   path([[83,121],[102,140],[135,99]]);
 }else if(kind===3){
   for(let i=0;i<3;i++){x.strokeRect(59+i*9,67+i*37,106,29);x.fillStyle="#8dc4d8";x.fillRect(72+i*9,76+i*37,12,10);}
 }else if(kind===4){
   x.strokeRect(54,63,112,112);x.strokeRect(75,84,70,70);
   for(let j=0;j<5;j++){path([[42,75+j*20],[54,75+j*20]]);path([[166,75+j*20],[178,75+j*20]]);}
 }else{
   const pts=[[60,78],[162,85],[111,127],[61,178],[162,175]];
   pts.forEach((p,i)=>{if(i!==2)path([pts[2],p]);x.beginPath();x.arc(p[0],p[1],7,0,TAU);x.stroke();});
 }
 x.font="500 22px monospace";x.fillStyle="#c1dfeb";
 x.fillText(["DOCUMENT INPUT","STRUCTURED RECORD","AUTHORIZATION","TENANT ISOLATION","SERVICE CORE","AUTHENTICATED API"][kind],222,83);
 for(let i=0;i<4;i++){x.fillStyle="rgba(126,187,209,"+(.42-i*.065)+")";x.fillRect(224,111+i*31,Math.min(500,350-(i%3)*49),5);}
 x.fillStyle="#79a8ba";x.font="17px monospace";x.fillText("OXO / ARCHITECTURE",222,267);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
function panel(parent,kind){
 const tex=panelTexture(kind),mat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const mesh=new T.Mesh(new T.PlaneGeometry(2.15,.85),mat);parent.add(mesh);
 const leader=new T.Line(new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(new Float32Array(9),3)),new T.LineBasicMaterial({color:0x91bfda,transparent:true,opacity:0,depthWrite:false}));
 leader.frustumCulled=false;parent.add(leader);
 return {mesh,leader,tex};
}
export function addCortexRelief(geometry){
 // Curvature proxy from the actual MRI triangle adjacency. Creases receive
 // deeper occlusion and light rather than a painted regular stripe pattern.
 const p=geometry?.attributes.position,n=geometry?.attributes.normal,index=geometry?.index;
 if(!p||!n||!index)return;
 const total=p.count,curvature=new Float32Array(total),weights=new Float32Array(total);
 const acc=(a,b)=>{
   const dx=p.getX(b)-p.getX(a),dy=p.getY(b)-p.getY(a),dz=p.getZ(b)-p.getZ(a);
   const length=Math.hypot(dx,dy,dz);
   if(length<.000005)return;
   curvature[a]+=(dx*n.getX(a)+dy*n.getY(a)+dz*n.getZ(a))/length;
   weights[a]++;
 };
 for(let i=0;i<index.count;i+=3){const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);acc(a,b);acc(a,c);acc(b,a);acc(b,c);acc(c,a);acc(c,b);}
 for(let i=0;i<total;i++)curvature[i]=unit(.50+2.9*curvature[i]/Math.max(1,weights[i]));
 const sums=new Float32Array(total),counts=new Float32Array(total);
 for(let i=0;i<index.count;i+=3){const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);sums[a]+=curvature[b]+curvature[c];sums[b]+=curvature[a]+curvature[c];sums[c]+=curvature[a]+curvature[b];counts[a]+=2;counts[b]+=2;counts[c]+=2;}
 for(let i=0;i<total;i++)curvature[i]=.64*curvature[i]+.36*sums[i]/Math.max(1,counts[i]);
 geometry.setAttribute("aOxoCavity",new T.BufferAttribute(curvature,1));
}
export function createMatteoObservatory(scene){
 const group=new T.Group();scene.add(group);
 const floorGroup=new T.Group();group.add(floorGroup);
 const floorUniforms={uAlpha:{value:0},uTime:{value:0}};
 const floor=new T.Mesh(new T.PlaneGeometry(48,48),new T.ShaderMaterial({uniforms:floorUniforms,vertexShader:vertexWorld,fragmentShader:floorFragment,transparent:true,depthWrite:false,side:T.DoubleSide}));
 floor.rotation.x=-Math.PI/2;floorGroup.add(floor);
 const arcs=[
  ellipse(floorGroup,1.76,1.76,.020,0x7bcfff,.48,-.10,TAU-.10),
  ellipse(floorGroup,2.09,2.09,.024,0x547ea9,.22,.20,TAU*.86),
  ellipse(floorGroup,2.43,2.43,.026,0x9c81de,.15,-.1,TAU*.67)
 ];
 const tickPts=[];for(let i=0;i<72;i++){const a=i*TAU/72,r=2.05;tickPts.push(new T.Vector3(Math.cos(a)*r,.030,Math.sin(a)*r),new T.Vector3(Math.cos(a)*(r+(i%6===0?.12:.045)),.030,Math.sin(a)*(r+(i%6===0?.12:.045))));}
 const ticks=new T.LineSegments(new T.BufferGeometry().setFromPoints(tickPts),new T.LineBasicMaterial({color:0x719fba,transparent:true,opacity:.23,depthWrite:false}));floorGroup.add(ticks);
 const halo=new T.Group();group.add(halo);
 const arcPoints=Array.from({length:142},(_,i)=>{const a=-.34+5.25*i/141;return new T.Vector3(2.48*Math.cos(a),1.83*Math.sin(a),0);});
 const arc=thinLine(halo,arcPoints,0x79b9dd,.22);
 halo.rotation.set(.30,-.26,-.32);
 const exhibits=new T.Group();group.add(exhibits);
 const panels=Array.from({length:6},(_,i)=>panel(exhibits,i));
 const layers=[];
 const specs=[
  {x:-5,y:2.7,z:-8.5,w:17,h:11,c:0x18446e,opacity:.27,seed:1,beam:0},
  {x:4,y:1.9,z:-6,w:12,h:9,c:0x203d66,opacity:.29,seed:2,beam:0},
  {x:-3.4,y:5.7,z:-3.7,w:12,h:17,c:0x376b98,opacity:.21,seed:3,beam:1},
  {x:2.8,y:.8,z:2.4,w:10,h:5,c:0x1b5b79,opacity:.16,seed:5,beam:0},
  {x:0,y:-1.6,z:-1,w:9,h:3.4,c:0x286183,opacity:.29,seed:7,beam:0},
  {x:3.2,y:.0,z:-2.5,w:7,h:4.7,c:0x504091,opacity:.18,seed:11,beam:0}
 ];
 specs.forEach(s=>{
   const uniforms={uTime:{value:0},uAlpha:{value:0},uSeed:{value:s.seed},uTint:{value:new T.Color(s.c)},uBeam:{value:s.beam}};
   const mesh=new T.Mesh(new T.PlaneGeometry(s.w,s.h),new T.ShaderMaterial({vertexShader:hazeVertex,fragmentShader:hazeFragment,uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false}));
   mesh.position.set(s.x,s.y,s.z);group.add(mesh);layers.push({mesh,uniforms,s});
 });
 const stream=makeStream(group);
 // Sparse, almost invisible glass architectural planes provide parallax.
 const planes=new T.Group();group.add(planes);
 const planeFrames=[];
 for(let i=0;i<4;i++){
   const o=new T.Group();planes.add(o);o.position.set((i%2?-1:1)*(3.4+i*.52),.55,-4.2-i*.95);
   o.rotation.y=(i%2?-.18:.21);const w=2.45+i*.22,h=6.9+i*.35;
   const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x1b4964,transparent:true,opacity:.045,depthWrite:false,side:T.DoubleSide}));o.add(panel);
   planeFrames.push([panel,frame(o,w,h,.003)]);
 }
 const right=new T.Vector3(),up=new T.Vector3(),forward=new T.Vector3(),anchor=new T.Vector3(),projected=new T.Vector3(),tmp=new T.Vector3(),viewCenter=new T.Vector3();
 return {
   update({time,progress,intro,framing,side,shots,compact,dpr,camera,brain,fit}){
     const alpha=unit((1-Math.max(0,(progress-.23)/.17)))*unit(.24+.76*framing)*intro;
     const env=alpha>.002;group.visible=env;
     if(!env)return;
     // Floor sits beneath the anatomical stem in the same scene.
     floorGroup.position.y=-1.42*brain.scale.x+.12;
     floorUniforms.uAlpha.value=alpha;floorUniforms.uTime.value=time;
     arcs.forEach((o,i)=>{o.material.opacity=alpha*[.60,.26,.23][i];o.rotation.y=time*(i%2?-.023:.018);});
     ticks.material.opacity=alpha*.28;
     halo.position.copy(brain.position);halo.position.y+=.3;halo.scale.setScalar(Math.max(.68,fit));
     halo.rotation.y=camera.rotation.y-.32;halo.rotation.z=-.30+.07*Math.sin(time*.23);arc.material.opacity=alpha*.32*framing;
     layers.forEach(({mesh,uniforms,s})=>{
       mesh.quaternion.copy(camera.quaternion);
       if(s.beam)mesh.rotateZ(-.32);
       uniforms.uAlpha.value=alpha*s.opacity*(compact?.63:1);
       uniforms.uTime.value=time;
     });
     stream.obj.position.copy(brain.position);stream.obj.scale.setScalar(Math.max(.64,fit));
     stream.uniforms.uAlpha.value=alpha*framing*(compact?.60:.88);stream.uniforms.uTime.value=time;stream.uniforms.uDpr.value=dpr;stream.uniforms.uMode.value=shots[1]*2+shots[2]*4;
     planeFrames.forEach(([p,f],i)=>{p.material.opacity=.035*alpha;f.material.opacity=alpha*(.10+i*.023);});
     exhibits.visible=!compact&&framing>.10&&progress<.22;
     if(!exhibits.visible)return;
     // Camera-facing mesh planes are positioned in 3D, at the edge of the
     // brain's reserved half of the frustum, rather than over the headline.
     camera.getWorldDirection(forward);right.set(1,0,0).applyQuaternion(camera.quaternion);up.set(0,1,0).applyQuaternion(camera.quaternion);
     brain.getWorldPosition(anchor);projected.copy(anchor).project(camera);
     const depth=Math.max(2,tmp.copy(anchor).sub(camera.position).dot(forward)-.36);
     const halfH=depth*Math.tan(T.MathUtils.degToRad(camera.fov*.5)),halfW=halfH*camera.aspect;
     viewCenter.copy(camera.position).addScaledVector(forward,depth);
     const direction=side>=0?1:-1;
     panels.forEach(({mesh,leader},i)=>{
       const beat=Math.floor(i/2),weight=shots[beat],which=i%2;
       const opacity=weight*alpha*.87;
       mesh.visible=leader.visible=opacity>.025;
       if(!mesh.visible)return;
       const cx=direction*(which? .80:.19),cy=which?-.47:.60;
       mesh.position.copy(viewCenter).addScaledVector(right,cx*halfW).addScaledVector(up,cy*halfH);
       mesh.quaternion.copy(camera.quaternion);mesh.rotateY(direction*(which?-.08:.09));
       mesh.scale.setScalar(Math.min(1.05,halfW*.165));
       mesh.material.opacity=opacity;
       // Short, quiet leader to a point on the edge of the 3D silhouette.
       const start=mesh.position.clone().addScaledVector(right,-direction*(which?1.06:-1.06)*mesh.scale.x);
       const end=anchor.clone().addScaledVector(right,direction*(which?.79:-.80)).addScaledVector(up,which?-.48:.80);
       const bend=start.clone().lerp(end,.45);bend.y=start.y;
       const a=leader.geometry.attributes.position;
       a.setXYZ(0,start.x,start.y,start.z);a.setXYZ(1,bend.x,bend.y,bend.z);a.setXYZ(2,end.x,end.y,end.z);a.needsUpdate=true;
       leader.material.opacity=opacity*.28;
     });
   },
   dispose(){panels.forEach(p=>p.tex.dispose());}
 };
}
