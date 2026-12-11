import {
  BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, ShaderMaterial,
  Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Group, WebGLRenderer, Color,
  Vector3, DoubleSide
} from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";

const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const defaults = { angle:-.28, tilt:0, zoom:1, points:0, wire:0, scan:0, beam:0, uv:0, ir:0, xrf:0, heat:0 };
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
  uniform float uUV,uIR,uXRF,uHeat,uAlpha,uScan,uBeam;
  float field(vec3 p){
    return clamp(.48+.19*sin(p.x*4.8+p.y*2.7)+.16*cos(p.z*6.8-p.y*4.0)+.16*sin(p.y*8.0+p.z*3.1),0.,1.);
  }
  vec3 heatColor(float t){
    vec3 c=mix(vec3(.055,.014,.26),vec3(.69,.035,.61),smoothstep(0.,.42,t));
    c=mix(c,vec3(1.,.21,.055),smoothstep(.35,.68,t));
    c=mix(c,vec3(1.,.92,.20),smoothstep(.64,.94,t));
    return mix(c,vec3(1.,.99,.89),smoothstep(.91,1.,t));
  }
  void main(){
    vec3 n=normalize(vNormal); if(!gl_FrontFacing)n=-n;
    float key=max(0.,dot(n,normalize(vec3(-.55,.7,.9))));
    float fill=max(0.,dot(n,normalize(vec3(.95,.12,-.42))));
    float rim=pow(1.-clamp(dot(n,normalize(vEye)),0.,1.),2.3);
    float v=field(vLocal);
    float shade=.25+.68*key+.15*fill;
    vec3 c=vec3(.82,.74,.62)*(shade+.07*v)+vec3(.17,.13,.09)*rim;
    vec3 uv=mix(vec3(.035,.025,.14),vec3(.41,.19,.95),shade)+vec3(.21,.98,.85)*smoothstep(.66,.87,v)*(.35+key*.55);
    vec3 ir=mix(vec3(.08,.013,.028),vec3(.93,.21,.23),shade)+vec3(.24,.05,.1)*rim;
    vec3 xrf=mix(vec3(.025,.12,.17),vec3(.09,.84,.72),shade)+vec3(.5,1.,.5)*smoothstep(.73,.9,v)*.38;
    vec3 thermal=heatColor(v)*(.63+.36*shade);
    c=mix(c,uv,uUV);c=mix(c,ir,uIR);c=mix(c,xrf,uXRF);c=mix(c,thermal,uHeat);
    float h=clamp((1.5-vLocal.y)/3.,0.,1.);
    float beam=exp(-abs(h-uScan)*58.)*uBeam;
    c+=beam*vec3(.13,.74,.95);
    gl_FragColor=vec4(clamp(c,0.,1.),uAlpha);
    #include <colorspace_fragment>
  }
`;

function normalizeGeometry(geo){
  geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new Vector3());
  // Normalize the longest dimension into the vertical axis of the scene.
  if(size.z>size.y&&size.z>size.x)geo.rotateX(-Math.PI/2);
  else if(size.x>size.y&&size.x>size.z)geo.rotateZ(Math.PI/2);
  // The Head sculpture STL is inverted after the up-axis conversion.
  // Correct its roll once in geometry space, before sampling surface points.
  // This keeps the solid, wireframe, point cloud and scan-height shader aligned.
  geo.rotateZ(Math.PI);
  geo.computeBoundingBox();
  const box=geo.boundingBox, centre=box.getCenter(new Vector3());
  const h=box.max.y-box.min.y;
  if(!Number.isFinite(h)||h<=0)throw Error("Invalid STL height");
  geo.translate(-centre.x,-centre.y,-centre.z);geo.scale(3/h,3/h,3/h);
  if(!geo.getAttribute("normal"))geo.computeVertexNormals();
  // Smooth the display normals without changing the triangle positions.
  const p=geo.getAttribute("position"), n=geo.getAttribute("normal"), sums=new Map();
  const key=i=>Math.round(p.getX(i)*10000)+","+Math.round(p.getY(i)*10000)+","+Math.round(p.getZ(i)*10000);
  for(let i=0;i<p.count;i++){
    const k=key(i),v=sums.get(k)||[0,0,0];
    v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);sums.set(k,v);
  }
  for(let i=0;i<p.count;i++){const v=sums.get(key(i)),l=Math.hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l);}
  n.needsUpdate=true;geo.computeBoundingSphere();return geo;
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
  const uniforms={uUV:{value:0},uIR:{value:0},uXRF:{value:0},uHeat:{value:0},uAlpha:{value:1},uScan:{value:0},uBeam:{value:0}};
  const surfaceMat=new ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:DoubleSide,transparent:true,depthWrite:true});
  const wireMat=new MeshBasicMaterial({color:0x75eeff,wireframe:true,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const pointMat=new PointsMaterial({color:0x9feaff,size:mobile()?.012:.009,transparent:true,opacity:.9,depthWrite:false,sizeAttenuation:true});
  let mesh,wire,points,geo,pointGeo,kind="",dead=false,raf=0,state={...defaults};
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
    for(const [key,uniform] of [["uv","uUV"],["ir","uIR"],["xrf","uXRF"],["heat","uHeat"],["scan","uScan"],["beam","uBeam"]])uniforms[uniform].value=clamp(state[key],0,1);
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
  }
  function loadArtec(buffer){
    geo=normalizeGeometry(new STLLoader().parse(buffer));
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
      const response=await fetch("/models/artec-head.stl",{signal:controller.signal});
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
    onReady?.(kind);queue();
  })();
  return {update(next){state={...defaults,...next};queue();},dispose(){
    dead=true;controller.abort();vis.disconnect();resize.disconnect();cancelAnimationFrame(raf);
    geo?.dispose();pointGeo?.dispose();surfaceMat.dispose();wireMat.dispose();pointMat.dispose();renderer.dispose();
  }};
}
