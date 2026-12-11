import {
  BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, ShaderMaterial,
  Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Group, WebGLRenderer, Color,
  Vector3, DoubleSide
} from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { normalizeRestorationGeometry } from "./restorationGeometry.js";

const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const defaults = { angle:-.28, tilt:0, zoom:1, points:0, wire:0, scan:0, beam:0, uv:0, ir:0, xrf:0, heat:0, phase:0 };
const vertex = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying vec3 vEye;
  void main(){
    vLocal=position; vNormal=normalize(normalMatrix*normal);
    vec4 mv=modelViewMatrix*vec4(position,1.0); vEye=normalize(-mv.xyz);
    gl_Position=projectionMatrix*mv;
  }
`;
const fragment = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying vec3 vEye;
  uniform float uUV,uIR,uXRF,uHeat,uAlpha,uScan,uBeam,uPhase;
  uniform vec3 uSites[4];

  float hash3(vec3 p){
    p=fract(p*.3183099+vec3(.11,.37,.73));
    p*=17.0;
    return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
  }
  float noise3(vec3 p){
    vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1.,0.,0.)),f.x),
      mix(hash3(i+vec3(0.,1.,0.)),hash3(i+vec3(1.,1.,0.)),f.x),f.y),
      mix(mix(hash3(i+vec3(0.,0.,1.)),hash3(i+vec3(1.,0.,1.)),f.x),
      mix(hash3(i+vec3(0.,1.,1.)),hash3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);
  }
  float fbm(vec3 p){return .57*noise3(p)+.28*noise3(p*2.08+3.1)+.15*noise3(p*4.17-7.3);}
  float sweep(float h,float t,float width){
    return exp(-abs(h-t)*width)*smoothstep(0.,.07,t)*(1.-smoothstep(.93,1.,t));
  }
  vec3 heatColor(float t){
    vec3 c=mix(vec3(.015,.008,.16),vec3(.18,.025,.78),smoothstep(.04,.32,t));
    c=mix(c,vec3(.83,.025,.46),smoothstep(.23,.53,t));
    c=mix(c,vec3(1.,.23,.035),smoothstep(.46,.72,t));
    c=mix(c,vec3(1.,.91,.13),smoothstep(.66,.91,t));
    return mix(c,vec3(1.,.99,.86),smoothstep(.91,1.,t));
  }
  void main(){
    vec3 n=normalize(vNormal); if(!gl_FrontFacing)n=-n;
    float key=max(0.,dot(n,normalize(vec3(-.55,.7,.9))));
    float fill=max(0.,dot(n,normalize(vec3(.95,.12,-.42))));
    float rim=pow(1.-clamp(dot(n,normalize(vEye)),0.,1.),2.3);
    float shade=.25+.68*key+.15*fill;
    vec3 p=vLocal;
    float h=clamp((1.5-p.y)/3.,0.,1.);
    float grain=fbm(p*7.5);
    float macro=fbm(p*2.6+vec3(3.,1.,0.));
    float textureMix=.65*macro+.35*grain;
    vec3 c=vec3(.82,.74,.62)*(shade+.07*grain)+vec3(.17,.13,.09)*rim;

    // UV: patchy fluorescence locked to the actual mesh, with a moving
    // optical excitation front. The mask is procedural, not measured UV.
    float ut=clamp((uPhase-.303)/.10,0.,1.);
    float fluorescent=smoothstep(.48,.65,textureMix+.07*sin(p.y*8.+p.z*5.));
    float speckle=smoothstep(.62,.83,noise3(p*36.));
    float uvReveal=smoothstep(h-.09,h+.06,ut);
    vec3 uv=mix(vec3(.018,.012,.09),vec3(.29,.075,.92),shade);
    uv+=vec3(.025,.85,.66)*fluorescent*(.23+.77*uvReveal)*(.45+.55*key);
    uv+=vec3(.27,.38,.96)*speckle*fluorescent*.28+vec3(.24,.08,.56)*rim;
    uv+=vec3(.21,.56,1.)*sweep(h,ut,46.)*.75;

    // IR: achromatic reflectance and fine synthetic contours. A magenta
    // light curtain is editorial; it does not claim subsurface data.
    float it=clamp((uPhase-.422)/.105,0.,1.);
    float irField=clamp(.24+.63*shade+.22*(macro-.5),0.,1.);
    float irEdge=1.-smoothstep(.035,.10,abs(fract(textureMix*9.)-.5));
    vec3 ir=vec3(irField)*vec3(.94,.97,1.);
    ir=mix(ir,vec3(.065,.04,.10),irEdge*.23*smoothstep(h-.10,h+.06,it));
    ir+=vec3(.47,.055,.28)*rim*.6+vec3(.95,.16,.50)*sweep(h,it,55.)*.40;

    // Spectroscopy: local surface locations selected from real mesh vertices.
    // These are illustrative site markers, not chemical identification.
    float xt=clamp((uPhase-.54)/.10,0.,1.);
    vec3 xrf=mix(vec3(.018,.045,.065),vec3(.045,.35,.37),shade);
    for(int i=0;i<4;i++){
      float siteReveal=smoothstep(float(i)*.19,float(i)*.19+.23,xt);
      float dist=length(p-uSites[i]);
      float dotMask=1.-smoothstep(.027,.047,dist);
      float ring=1.-smoothstep(.010,.026,abs(dist-(.105+.022*sin(xt*5.+float(i)))));
      float halo=exp(-dist*dist*70.);
      vec3 siteColor=mix(vec3(.055,.91,.72),vec3(.97,.84,.21),float(i)/3.);
      xrf+=siteColor*siteReveal*(dotMask*.95+ring*.8+halo*.35);
    }
    xrf+=vec3(.08,.45,.39)*rim+sweep(h,xt,34.)*vec3(.08,.53,.44);

    // Thermal: multi-scale, continuous synthetic field, false-color
    // transfer function and antialiased isolines. No temperature numbers.
    float tt=clamp((uPhase-.659)/.105,0.,1.);
    float thermalField=clamp(.12+.54*macro+.23*grain+.18*sin(p.y*3.1-p.x*1.6)+.07*cos(p.z*5.3),0.,1.);
    float level=thermalField*13.;
    float edge=abs(fract(level)-.5);
    float aa=max(fwidth(level),.015);
    float contour=1.-smoothstep(.027,.027+aa,edge);
    vec3 thermal=heatColor(thermalField)*(.72+.28*shade);
    thermal=mix(thermal,vec3(1.,.91,.80),contour*.33*smoothstep(h-.08,h+.07,tt));
    thermal+=vec3(1.,.43,.13)*sweep(h,tt,40.)*.33;

    c=mix(c,uv,uUV);c=mix(c,ir,uIR);c=mix(c,xrf,uXRF);c=mix(c,thermal,uHeat);
    float beam=exp(-abs(h-uScan)*58.)*uBeam;
    c+=beam*vec3(.13,.74,.95);
    gl_FragColor=vec4(clamp(c,0.,1.),uAlpha);
    #include <colorspace_fragment>
  }
`;

function chooseSites(geo){
  const pos=geo.getAttribute("position");
  const targets=[[-.29,.70],[.29,.23],[-.16,-.25],[.38,-.88]];
  return targets.map(([x,y])=>{
    let best=Infinity,at=0;
    for(let i=0;i<pos.count;i++){
      // Prefer the outward-facing (+Z) surface, with a stable XY target.
      const dx=pos.getX(i)-x,dy=pos.getY(i)-y;
      const score=dx*dx+dy*dy-.07*pos.getZ(i);
      if(score<best){best=score;at=i;}
    }
    return new Vector3().fromBufferAttribute(pos,at);
  });
}

function sampleSurface(geo,count){
  const pos=geo.getAttribute("position"), tri=pos.count/3, a=new Vector3(),b=new Vector3(),c=new Vector3(),u=new Vector3(),v=new Vector3();
  const cumulative=new Float64Array(tri);let total=0;
  for(let i=0;i<tri;i++){a.fromBufferAttribute(pos,i*3);b.fromBufferAttribute(pos,i*3+1);c.fromBufferAttribute(pos,i*3+2);total+=u.subVectors(b,a).cross(v.subVectors(c,a)).length();cumulative[i]=total;}
  if(!(total>0))throw Error("Empty scan");
  let seed=12731;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const arr=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    const r=rand()*total;let lo=0,hi=tri-1;
    while(lo<hi){const m=(lo+hi)>>1;if(cumulative[m]<r)lo=m+1;else hi=m;}
    a.fromBufferAttribute(pos,lo*3);b.fromBufferAttribute(pos,lo*3+1);c.fromBufferAttribute(pos,lo*3+2);
    let s=rand(),t=rand();if(s+t>1){s=1-s;t=1-t;}
    u.copy(a).addScaledVector(v.subVectors(b,a),s).addScaledVector(v.subVectors(c,a),t);
    arr.set([u.x,u.y,u.z],i*3);
  }
  const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(arr,3));g.computeBoundingSphere();return g;
}
export function mountRestorationPointScene(canvas,{onReady}={}){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setClearColor(0,0);
  const scene=new Scene(),camera=new PerspectiveCamera(35,1,.1,60),group=new Group();
  scene.add(group);
  const controller=new AbortController();
  const mobile=()=>window.matchMedia("(max-width:767px)").matches;
  const uniforms={uUV:{value:0},uIR:{value:0},uXRF:{value:0},uHeat:{value:0},uAlpha:{value:1},uScan:{value:0},uBeam:{value:0},uPhase:{value:0},uSites:{value:[new Vector3(),new Vector3(),new Vector3(),new Vector3()]}};
  const surfaceMat=new ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:DoubleSide,transparent:true,depthWrite:true});
  const wireMat=new MeshBasicMaterial({color:0x75eeff,wireframe:true,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const pointMat=new PointsMaterial({color:0x9feaff,size:mobile()?.012:.009,transparent:true,opacity:.9,depthWrite:false,sizeAttenuation:true});
  let mesh,wire,points,geo,pointGeo,kind="",dead=false,raf=0,announced=false,state={...defaults};
  let visible=true;
  const vis=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)queue();else{cancelAnimationFrame(raf);raf=0;}});
  vis.observe(canvas);
  const resize=new ResizeObserver(()=>queue());resize.observe(canvas);
  const tint=new Color(),baseTint=new Color("#b8f5ff"),uvTint=new Color("#9c77ff"),irTint=new Color("#ff5977"),xrfTint=new Color("#4cffe5"),heatTint=new Color("#ff963e");
  function queue(){if(!dead&&visible&&!raf)raf=requestAnimationFrame(draw);}
  function draw(){
    raf=0;if(dead||!visible||!kind)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(window.devicePixelRatio||1,mobile()?1.25:1.75);
    if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
    if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w,h,false);
    camera.aspect=w/h;
    const portraitFactor=Math.max(1,.72/camera.aspect);
    camera.position.set(0,.035,6.45*portraitFactor/clamp(state.zoom,.7,1.3));
    camera.updateProjectionMatrix();
    group.rotation.set(state.tilt,state.angle,0);
    for(const [key,uniform] of [["uv","uUV"],["ir","uIR"],["xrf","uXRF"],["heat","uHeat"],["scan","uScan"],["beam","uBeam"],["phase","uPhase"]])uniforms[uniform].value=clamp(state[key],0,1);
    tint.copy(baseTint).lerp(uvTint,state.uv).lerp(irTint,state.ir).lerp(xrfTint,state.xrf).lerp(heatTint,state.heat);
    wireMat.color.copy(tint);pointMat.color.copy(tint);
    const p=clamp(state.points,0,1),v=clamp(state.wire,0,1);
    if(mesh){
      uniforms.uAlpha.value=clamp(1-p*.98-v*.42,.015,1);
      mesh.visible=uniforms.uAlpha.value>.025;
      surfaceMat.depthWrite=uniforms.uAlpha.value>.65;
      wire.visible=v>.015;wireMat.opacity=v*.74;
      points.visible=p>.015;pointMat.opacity=p*.95;
    }else{
      points.visible=true;pointMat.opacity=.97;
      pointMat.color.copy(tint);
      if(state.uv+state.ir+state.xrf+state.heat<.1&&p<.1)pointMat.color.set("#dfcdb4");
    }
    renderer.render(scene,camera);
    // Do not remove the same-model poster until the first actual WebGL frame.
    if(!announced){announced=true;onReady?.(kind);}
  }
  function loadArtec(buffer){
    geo=normalizeRestorationGeometry(new STLLoader().parse(buffer));
    uniforms.uSites.value=chooseSites(geo);
    pointGeo=sampleSurface(geo,mobile()?42000:90000);
    mesh=new Mesh(geo,surfaceMat);wire=new Mesh(geo,wireMat);points=new Points(pointGeo,pointMat);
    wire.renderOrder=2;points.renderOrder=3;group.add(mesh,wire,points);kind="artec";
  }
  async function loadDavid(){
    const res=await fetch("/models/david-points.bin",{signal:controller.signal});
    if(!res.ok)throw Error("No fallback model");
    const buf=await res.arrayBuffer();if(dead||buf.byteLength!==420000*16)throw Error("Invalid fallback");
    const raw=new Float32Array(buf),step=mobile()?7:3,count=Math.ceil(raw.length/4/step);
    const arr=new Float32Array(count*3),colors=new Float32Array(count*3);
    let j=0;for(let i=0;i<raw.length;i+=4*step){arr.set([raw[i],raw[i+1],raw[i+2]],j*3);const s=.28+.72*raw[i+3];colors.set([s,s,s],j*3);j++;}
    pointGeo=new BufferGeometry();pointGeo.setAttribute("position",new Float32BufferAttribute(arr,3));pointGeo.setAttribute("color",new Float32BufferAttribute(colors,3));pointGeo.computeBoundingSphere();
    pointMat.vertexColors=true;pointMat.needsUpdate=true;points=new Points(pointGeo,pointMat);group.add(points);kind="david";
  }
  (async()=>{
    try{
      const response=await fetch("/models/artec-head.stl",{signal:controller.signal,credentials:"same-origin",mode:"cors"});
      if(!response.ok)throw Error("Artec scan unavailable");
      const buf=await response.arrayBuffer();
      if(dead)return;
      if(buf.byteLength<134||buf.byteLength>24*1024*1024)throw Error("Invalid scan size");
      // The preparation script writes validated binary STL; reject SPA fallback.
      if(84+new DataView(buf).getUint32(80,true)*50!==buf.byteLength)throw Error("Invalid binary STL");
      loadArtec(buf);
    }catch{
      if(dead)return;
      geo?.dispose();pointGeo?.dispose();group.clear();mesh=wire=points=geo=pointGeo=undefined;
      try{await loadDavid();}catch{return;}
    }
    if(dead)return;
    queue();
  })();
  return {update(next){state={...defaults,...next};queue();},dispose(){
    dead=true;controller.abort();vis.disconnect();resize.disconnect();cancelAnimationFrame(raf);
    geo?.dispose();pointGeo?.dispose();surfaceMat.dispose();wireMat.dispose();pointMat.dispose();renderer.dispose();
  }};
}
