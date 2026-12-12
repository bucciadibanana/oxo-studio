import * as T from "three";
// OXO STUDIO — original GLSL and geometry. No third-party shader code.
 // Visual research: procedural/deformed tunnels (iq), luminous depth layers
 // (mrange). The actual wall and optical material are authored for this scene.
export const SHAFT_LENGTH=72;
const TAU=Math.PI*2;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function shaftCenter(d){
  const k=smooth(d/7);
  return new T.Vector3(k*(.62*Math.sin(d*.115)+.26*Math.sin(d*.27)), -1.99-d, k*.57*Math.sin(d*.09+Math.sin(d*.16)*.5));
}
function radius(d,a){
  const growth=smooth(d/4.5);
  const twist=a+d*.115+.18*Math.sin(d*.17);
  const flute=.5+.5*Math.cos(twist*6);
  const band=.5+.5*Math.cos(d*3.15+.6*Math.sin(twist*3.));
  return 2.10+growth*(.25+.36*flute+.12*flute*flute-.065*band*band);
}
function wallPoint(d,a){
  const c=shaftCenter(d),r=radius(d,a);
  return c.add(new T.Vector3(Math.cos(a)*r,0,Math.sin(a)*r));
}
function buildWall(){
  const around=128,along=360;
  const vertices=[],uv=[],indices=[];
  for(let i=0;i<=along;i++){
    const d=SHAFT_LENGTH*i/along,c=shaftCenter(d);
    for(let j=0;j<=around;j++){
      const a=j/around*TAU,r=radius(d,a);
      vertices.push(c.x+r*Math.cos(a),c.y,c.z+r*Math.sin(a));
      uv.push(j/around,i/along);
    }
  }
  for(let i=0;i<along;i++)for(let j=0;j<around;j++){
    const a=i*(around+1)+j,b=a+1,c=a+around+1,e=c+1;
    indices.push(a,b,c,b,e,c);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  // Weld the normals of the UV seam without welding the UV coordinates.
  const n=geo.attributes.normal;
  const average=new T.Vector3(),other=new T.Vector3();
  for(let i=0;i<=along;i++){
    const a=i*(around+1),b=a+around;
    average.fromBufferAttribute(n,a).add(other.fromBufferAttribute(n,b)).normalize();
    n.setXYZ(a,average.x,average.y,average.z);n.setXYZ(b,average.x,average.y,average.z);
  }
  n.needsUpdate=true;geo.computeBoundingSphere();return geo;
}
const vertexShader=`
varying vec2 vShaftUv;
varying vec3 vShaftWorld;
varying vec3 vShaftNormal;
void main(){
 vShaftUv=uv;
 vec4 world=modelMatrix*vec4(position,1.0);
 vShaftWorld=world.xyz;
 vShaftNormal=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*world;
}
`;
const fragmentShader=`
uniform float uTime;
uniform float uTravel;
varying vec2 vShaftUv;
varying vec3 vShaftWorld;
varying vec3 vShaftNormal;
void main(){
 float a=vShaftUv.x*6.28318530718;
 float d=vShaftUv.y*72.0;
 float helix=a+d*.115+.18*sin(d*.17);
 float flute=.5+.5*cos(helix*6.0);
 float ridge=pow(flute,2.4);
 float rings=.5+.5*cos(d*3.15+.6*sin(helix*3.0));
 float collar=pow(rings,18.0);
 float filaments=pow(.5+.5*cos(helix*3.0-.12*sin(d*.24)),40.0);
 float fine=.5+.5*sin(d*105.0+.7*sin(helix*12.0));
 float weave=.5+.5*sin(helix*26.0+d*1.1);
 float wave=.5+.5*sin(d*.42-uTime*.62+sin(helix*2.0));
 // The entrance carries the same finer branching energy as the aperture.
 float entrance=exp(-d*.13);
 float warped=helix*7.0+.65*sin(d*.83+helix*3.0);
 float weaveLight=pow(.5+.5*cos(warped),28.0);
 float flow=pow(.5+.5*sin(d*.58-uTime*.83+.9*sin(helix*4.0)),7.0);
 vec3 viewDir=normalize(cameraPosition-vShaftWorld);
 vec3 n=normalize(-vShaftNormal);
 vec3 key=normalize(vec3(.48,.75,-.38));
 vec3 rim=normalize(vec3(-.72,.30,.42));
 float nl=max(0.0,dot(n,key));
 float highlight=pow(max(0.0,dot(n,normalize(key+viewDir))),24.0);
 float second=pow(max(0.0,dot(n,normalize(rim+viewDir))),14.0);
 float fresnel=pow(1.0-clamp(abs(dot(n,viewDir)),0.0,1.0),2.1);
 float tone=.5+.5*sin(d*.13+helix*1.0+uTime*.12);
 vec3 steel=mix(vec3(.025,.037,.057),vec3(.17,.22,.28),ridge*.65+collar*.30);
 steel*=.79+.18*nl+.11*fine+.06*weave;
 vec3 cyan=vec3(.20,.72,.95),violet=vec3(.48,.25,.78);
 vec3 tint=mix(cyan,violet,tone);
 vec3 color=steel+(highlight*.46+second*.16)*mix(vec3(.66,.79,.90),tint,.48);
 color+=tint*(fresnel*.06+collar*.11+filaments*(.26+.26*wave));
 float sweep=exp(-abs(d-uTravel-9.0)*.24);
 color+=tint*sweep*(.06+.16*ridge);
 color+=tint*entrance*(weaveLight*(.12+.30*flow)+.045*ridge);
 float dist=length(cameraPosition-vShaftWorld);
 float atmosphere=exp(-dist*.043);
 color=mix(vec3(.010,.018,.032),color,atmosphere);
 color*=1.0-smoothstep(64.0,72.0,d)*.58;
 gl_FragColor=vec4(color,1.0);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`;
export function createMatteoShaderTunnel(parent){
  const group=new T.Group();parent.add(group);
  const uniforms={uTime:{value:0},uTravel:{value:0}};
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.BackSide,depthWrite:true});
  group.add(new T.Mesh(buildWall(),material));
  // These thin physical light rails follow the actual folded shell in space.
  const railMaterial=new T.MeshStandardMaterial({color:0x78b9df,metalness:.25,roughness:.27,emissive:0x4c9bd4,emissiveIntensity:1.55});
  for(let i=0;i<3;i++){
    const points=[];
    for(let j=0;j<=240;j++){
      const d=.12+(SHAFT_LENGTH-.4)*j/240;
      const a=i*TAU/3+.22-d*.115-.18*Math.sin(d*.17);
      const c=shaftCenter(d),pt=wallPoint(d,a);
      pt.x=c.x+(pt.x-c.x)*.982;pt.z=c.z+(pt.z-c.z)*.982;
      points.push(pt);
    }
    const curve=new T.CatmullRomCurve3(points);
    group.add(new T.Mesh(new T.TubeGeometry(curve,256,.018,6,false),railMaterial));
  }
  const cap=shaftCenter(SHAFT_LENGTH);
  const end=new T.Mesh(new T.CircleGeometry(3.2,96),new T.MeshBasicMaterial({color:0x05090e,side:T.DoubleSide}));
  end.rotation.x=Math.PI/2;end.position.copy(cap);group.add(end);
  return {group,update(time,travel){uniforms.uTime.value=time;uniforms.uTravel.value=travel;}};
}
