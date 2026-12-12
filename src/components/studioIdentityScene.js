import { WebGLRenderer, Scene, PerspectiveCamera, Group, BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, Color, LineSegments, LineBasicMaterial, Vector3 } from "three";

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function shapePoint(mode,index,count,r){
  const t=index/count, j=index%11, f=r(),g=r(),h=r();
  if(mode===0){
    // Layered luminous data monolith, with dense edge structure.
    const z=(j-5)*.27,side=index%4;
    const a=lerp(-1.22,1.22,f),b=lerp(-.87,.87,g);
    return side===0?[a,-.87,z]:side===1?[a,.87,z]:side===2?[-1.22,b,z]:[1.22,b,z];
  }
  if(mode===1){
    // Scanned document planes; regular lines evoke rows of text.
    const sheet=index%5, row=Math.floor(index/5)%20;
    return [lerp(-.90,.90,f)*(.84+.16*h),1.25-row*.13+(g-.5)*.016,(sheet-2)*.24];
  }
  if(mode===2){
    // Metadata packets moving into parallel rails.
    const lane=index%9,cluster=Math.floor(index/9)%8;
    const x=(cluster-3.5)*.36+(f-.5)*.20;
    const y=(lane-4)*.26+(g-.5)*.11;
    const z=(h-.5)*.70+Math.sin(cluster*.75)*.26;
    return [x,y,z];
  }
  if(mode===3){
    // Three-dimensional software service layers with cube-shaped modules.
    const layer=index%5,node=Math.floor(index/5)%4;
    const x=(node%2-.5)*1.44+(f-.5)*.64,y=(layer-2)*.55+(g-.5)*.12,z=(Math.floor(node/2)-.5)*1.44+(h-.5)*.64;
    return [x,y,z];
  }
  // Orbital network: a spherical surface with dense connected latitude rings.
  const phi=Math.acos(1-2*(Math.floor(t*28)+.5)/28),theta=2*Math.PI*f;
  const radius=1.30+(g-.5)*.06;
  return [radius*Math.sin(phi)*Math.cos(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.sin(theta)];
}
function lineData(mode){
  const a=[];
  const line=(u,v)=>a.push(...u,...v);
  const rect=(x0,x1,y0,y1,z)=>{line([x0,y0,z],[x1,y0,z]);line([x1,y0,z],[x1,y1,z]);line([x1,y1,z],[x0,y1,z]);line([x0,y1,z],[x0,y0,z]);};
  if(mode===0){for(let i=0;i<11;i++)rect(-1.22,1.22,-.87,.87,(i-5)*.27);for(const x of [-1.22,1.22])for(const y of [-.87,.87])line([x,y,-1.35],[x,y,1.35]);}
  if(mode===1){for(let i=0;i<5;i++){const z=(i-2)*.24;rect(-1,1,-1.35,1.35,z);for(let y=-1.05;y<1.10;y+=.22)line([-.82,y,z],[.82,y,z]);}}
  if(mode===2){for(let j=0;j<9;j++){const y=(j-4)*.26;line([-1.55,y,0],[1.55,y,0]);for(let k=0;k<8;k++){const x=(k-3.5)*.36;rect(x-.12,x+.12,y-.08,y+.08,Math.sin(k*.75)*.26);}}}
  if(mode===3){for(let y=-1.1;y<=1.11;y+=.55){for(const x of [-.72,.72])for(const z of [-.72,.72]){const v=[x,y,z];line(v,[x,y+.22,z]);line([x-.38,y,z],[x+.38,y,z]);line([x,y,z-.38],[x,y,z+.38]);}line([-.72,y,-.72],[.72,y,.72]);line([-.72,y,.72],[.72,y,-.72]);}for(const x of [-.72,.72])for(const z of [-.72,.72])line([x,-1.1,z],[x,1.1,z]);}
  if(mode===4){for(let j=1;j<12;j++){const p=j*Math.PI/12;for(let i=0;i<64;i++){const a=i*2*Math.PI/64,b=(i+1)*2*Math.PI/64;line([1.3*Math.sin(p)*Math.cos(a),1.3*Math.cos(p),1.3*Math.sin(p)*Math.sin(a)],[1.3*Math.sin(p)*Math.cos(b),1.3*Math.cos(p),1.3*Math.sin(p)*Math.sin(b)]);}}for(let j=0;j<8;j++){const a=j*Math.PI/4;for(let i=0;i<32;i++){const p=i*Math.PI/32,q=(i+1)*Math.PI/32;line([1.3*Math.sin(p)*Math.cos(a),1.3*Math.cos(p),1.3*Math.sin(p)*Math.sin(a)],[1.3*Math.sin(q)*Math.cos(a),1.3*Math.cos(q),1.3*Math.sin(q)*Math.sin(a)]);}}}
  return new Float32BufferAttribute(a,3);
}

export function mountStudioIdentityScene(canvas,{palette,shapeOrder,onReady}){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setClearColor(0,0);
  const scene=new Scene(),camera=new PerspectiveCamera(38,1,.1,40),group=new Group();
  scene.add(group);
  const mobile=()=>window.innerWidth<768,count=mobile()?5500:13500,shapes=[];
  for(let mode=0;mode<5;mode++){const r=seeded(14271),a=new Float32Array(count*3);for(let i=0;i<count;i++)a.set(shapePoint(mode,i,count,r),i*3);shapes.push(a);}
  const geometry=new BufferGeometry(),data=new Float32BufferAttribute(shapes[0].slice(),3),target=new Float32BufferAttribute(shapes[0].slice(),3),random=new Float32Array(count),r=seeded(81273);
  for(let i=0;i<count;i++)random[i]=r();
  geometry.setAttribute("position",data);geometry.setAttribute("aTarget",target);geometry.setAttribute("aSeed",new Float32BufferAttribute(random,1));
  const uniforms={uMix:{value:0},uPhase:{value:0},uTint:{value:new Color(palette[0])},uPixel:{value:1}};
  const material=new ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
    attribute vec3 aTarget;attribute float aSeed;uniform float uMix,uPhase,uPixel;varying float vGlow,vSeed;
    void main(){vec3 p=mix(position,aTarget,uMix);float wave=sin(p.x*4.+p.z*2.+uPhase*10.);p.y+=.045*sin(uMix*3.14159265)*wave;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((1.1+2.6*aSeed)*uPixel*5./(-mv.z),1.,4.8);float band=exp(-abs((p.y+1.5)/3.-fract(uPhase*4.))*24.);vGlow=.35+.44*aSeed+.37*band;vSeed=aSeed;}
  `,fragmentShader:`
    uniform vec3 uTint;varying float vGlow,vSeed;
    void main(){float d=length(gl_PointCoord-.5);float a=1.-smoothstep(.20,.5,d);vec3 c=mix(uTint,vec3(.88,.96,1.),vSeed*vSeed*.63);gl_FragColor=vec4(c,a*vGlow);#include <colorspace_fragment>
    }
  `.replace(";#include",";\n#include")});
  const cloud=new Points(geometry,material);cloud.frustumCulled=false;group.add(cloud);
  const outlines=Array.from({length:5},(_,mode)=>{const g=new BufferGeometry();g.setAttribute("position",lineData(mode));const m=new LineBasicMaterial({color:palette[0],transparent:true,opacity:0,depthWrite:false});const obj=new LineSegments(g,m);group.add(obj);return obj;});
  let state={shape:0,turn:-.16,tilt:.06,zoom:1,phase:0},raf=0,dead=false,visible=true,ready=false,prev=-1,next=-1;
  const tint=new Color(),colors=palette.map(c=>new Color(c));
  function queue(){if(!dead&&visible&&!raf)raf=requestAnimationFrame(draw);}
  function draw(){
    raf=0;if(dead||!visible)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(window.devicePixelRatio||1,mobile()?1.25:1.65);
    if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
    if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.position.set(0,0,6.45*Math.max(1,.79/camera.aspect)/clamp(state.zoom,.85,1.17));camera.updateProjectionMatrix();
    const s=clamp(state.shape,0,shapeOrder.length-1),i=Math.floor(s),j=Math.min(shapeOrder.length-1,i+1),t=ease(s-i),a=shapeOrder[i],b=shapeOrder[j];
    if(a!==prev){data.array.set(shapes[a]);data.needsUpdate=true;prev=a;}
    if(b!==next){target.array.set(shapes[b]);target.needsUpdate=true;next=b;}
    uniforms.uMix.value=t;uniforms.uPhase.value=state.phase;uniforms.uPixel.value=dpr;
    tint.copy(colors[i]).lerp(colors[j],t);uniforms.uTint.value.copy(tint);
    outlines.forEach((line,k)=>{line.material.color.copy(tint);const v=(k===a?1-t:0)+(k===b?t:0);line.visible=v>.005;line.material.opacity=.23*v;});
    group.rotation.set(state.tilt-.18,state.turn+.18,.035);
    renderer.render(scene,camera);
    if(!ready){ready=true;onReady?.();}
  }
  const resize=new ResizeObserver(queue);resize.observe(canvas);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)queue();else{cancelAnimationFrame(raf);raf=0;}});observer.observe(canvas);
  queue();
  return {update(nextState){state={...state,...nextState};queue();},dispose(){dead=true;cancelAnimationFrame(raf);resize.disconnect();observer.disconnect();geometry.dispose();material.dispose();outlines.forEach(x=>{x.geometry.dispose();x.material.dispose();});renderer.dispose();}};
}
