import * as T from "three";

// OXO / BIBLIOGRAPHIC ATLAS. One spatial sequence: physical volume,
// bibliographic description, structured record, shared catalogue.
// Illustrative objects only. No fictional catalogue identifiers or live queries.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=T.MathUtils.lerp;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const seeded=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const palette={night:0x080c14,frame:0x142029,edge:0x7197aa,lamp:0x91cfff};
const BOX=new T.BoxGeometry(1,1,1);
function box(parent,material,w,h,d,x=0,y=0,z=0){
 const o=new T.Mesh(BOX,material);o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o;
}
function plane(parent,material,w,h,x=0,y=0,z=0,ry=0){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),material);o.position.set(x,y,z);o.rotation.y=ry;parent.add(o);return o;
}
function paperTexture(kind){
 const c=document.createElement("canvas");c.width=1024;c.height=1408;
 const x=c.getContext("2d");if(!x)throw Error("Canvas texture unavailable");
 const rng=seeded(1997+kind*37),dark=kind===0;
 x.fillStyle=dark?"#1a2c3b":"#e3dfd1";x.fillRect(0,0,c.width,c.height);
 for(let i=0;i<16500;i++){
   const k=rng();x.fillStyle=dark?"rgba(183,204,217,"+(k*.045)+")":"rgba(62,51,37,"+(k*.046)+")";
   x.fillRect(rng()*c.width,rng()*c.height,1+rng()*2,1+rng()*2);
 }
 const ink=dark?"#c7dce3":"#273844",softInk=dark?"#8eacbf":"#53646a";
 x.strokeStyle=softInk;x.lineWidth=2;x.strokeRect(45,45,934,1318);
 const text=(s,y,size=32,font="Arial",color=ink)=>{x.fillStyle=color;x.font=size+"px "+font;x.fillText(s,87,y);};
 const rule=y=>{x.strokeStyle=softInk;x.lineWidth=1.5;x.beginPath();x.moveTo(87,y);x.lineTo(937,y);x.stroke();};
 if(kind===0){
   text("OXO  /  BIBLIOTECONOMIA",153,25,"monospace");
   rule(190);
   text("ATLANTE",398,100,"Georgia");
   text("DELLA",516,100,"Georgia");
   text("LETTURA",634,100,"Georgia");
   x.strokeStyle="#7197aa";x.lineWidth=2;
   for(let i=0;i<9;i++){
     x.beginPath();x.ellipse(510,950,345-i*31,165-i*11,-.26,0,Math.PI*2);x.stroke();
   }
   text("ESEMPIO DIDATTICO",1280,25,"monospace");
 }else if(kind===1||kind===2){
   text("ESEMPIO DIDATTICO",138,24,"monospace");rule(173);
   if(kind===1){
     text("Il libro e la memoria",260,46,"Georgia");
     const paras=[
       ["Un documento conserva una storia.","La sua descrizione permette di","riconoscerlo e di distinguerlo."],
       ["Titolo, responsabilità ed edizione","offrono elementi per l'identificazione.","La pubblicazione e la descrizione","fisica completano il contesto."],
       ["Il catalogo organizza queste","informazioni per renderle reperibili.","Ogni accesso rinvia a una descrizione","coerente e controllata."]
     ];let y=347;
     for(const p of paras){for(const line of p){text(line,y,34,"Georgia");y+=49;}y+=49;}
   }else{
     text("ATLANTE",343,94,"Georgia");text("DELLA LETTURA",449,75,"Georgia");
     rule(513);text("Frontespizio dimostrativo",589,36,"Georgia");
     text("Titolo e responsabilità",745,36,"Georgia");text("Edizione e pubblicazione",800,36,"Georgia");
     text("Descrizione fisica",855,36,"Georgia");
   }
   rule(1238);text("OXO / STUDIO BIBLIOGRAFICO",1290,23,"monospace");
 }else{
   const data=[
    ["DESCRIZIONE","SCHEDA BIBLIOGRAFICA",["Titolo","Responsabilità","Edizione","Pubblicazione","Descrizione fisica","Identificativi"]],
    ["STRUTTURA","MARC 21 / ESEMPI DI CAMPI",["100  Nome di persona","245  Titolo","250  Edizione","264  Pubblicazione","300  Descrizione fisica","020  ISBN"]],
    ["CONNESSIONI","CATALOGHI E ACCESSO",["SBN  Catalogo collettivo","BID  Identificativo notizia","OPAC  Consultazione","Z39.50  Ricerca e recupero","UNIMARC  Formato di scambio","Authority  Punti di accesso"]]
   ][kind-3];
   text("OXO / ESEMPIO DIDATTICO",130,25,"monospace");rule(179);
   text(data[0],280,52,"Arial");text(data[1],346,25,"monospace");rule(405);
   let y=510;
   for(const line of data[2]){text(line,y,34,"Arial");rule(y+23);y+=106;}
   text("NESSUN RECORD REALE",1280,23,"monospace");
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
function makeBook(parent,materials,textures){
 const group=new T.Group();parent.add(group);
 const W=1.57,H=2.40;
 const tex=kind=>new T.MeshStandardMaterial({map:textures[kind],roughness:.88,metalness:0,side:T.DoubleSide});
 const coverFace=tex(0),leftPage=tex(1),rightPage=tex(2);
 // Spine, sewn text block, linen boards and visible individual paper edges.
 box(group,materials.cover,.16,H+.15,.28,0,0,-.015);
 box(group,materials.cover,W+.09,H+.12,.105,W/2+.065,0,-.19);
 box(group,materials.pages,W,H,.255,W/2+.07,0,-.025);
 const edges=[];for(let i=0;i<26;i++){
   const z=-.142+i*.0102;
   edges.push([W+.072,-H*.5+.013,z,W+.072,H*.5-.013,z]);
   edges.push([.078,H*.5+.002,z,W+.072,H*.5+.002,z]);
 }
 group.add(new T.LineSegments(new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(edges.flat(),3)),materials.paperEdge));
 plane(group,rightPage,W,H,W/2+.07,0,.104);
 const hinge=new T.Group();group.add(hinge);
 box(hinge,materials.cover,W+.10,H+.13,.088,W/2+.06,0,.202);
 plane(hinge,coverFace,W+.03,H+.04,W/2+.06,0,.248);
 box(hinge,materials.pages,W,H,.095,W/2+.07,0,.106);
 plane(hinge,leftPage,W,H,W/2+.07,0,.056,Math.PI);
 // A genuinely bent leaf; it turns about the binding, not a flat card.
 const turning=new T.Group();group.add(turning);
 const geometry=new T.PlaneGeometry(W,H,36,12);
 const leaf=new T.Mesh(geometry,rightPage);turning.add(leaf);
 leaf.position.set(W/2+.07,0,.119);
 const initial=geometry.attributes.position.array.slice();
 const binding=new T.Line(new T.BufferGeometry().setFromPoints([V(0,-H*.50,.16),V(0,H*.50,.16)]),materials.paperEdge);
 group.add(binding);
 return {group,update(open,turn){
   hinge.rotation.y=-Math.PI*.965*open;
   turning.visible=turn>.002&&turn<.998;
   if(turning.visible){
     turning.rotation.y=-Math.PI*.96*turn;
     const a=geometry.attributes.position;
     const curl=Math.sin(Math.PI*turn)*.34;
     for(let i=0;i<a.count;i++){
       const t=(initial[i*3]+W/2)/W;
       a.setXYZ(i,initial[i*3],initial[i*3+1],Math.sin(Math.PI*t)*curl);
     }
     a.needsUpdate=true;geometry.computeVertexNormals();
   }
 }};
}
function makeCards(parent,materials,textures){
 const result=[];
 for(let i=0;i<3;i++){
   const g=new T.Group();parent.add(g);
   const w=1.83,h=2.51;
   box(g,materials.pages,w,h,.025);
   const face=new T.MeshStandardMaterial({map:textures[i+3],roughness:.89,metalness:0,side:T.DoubleSide});
   plane(g,face,w-.035,h-.035,0,0,.0135);
   result.push(g);
 }
 return result;
}
function batch(parent,items,mat,outlineMat){
 if(!items.length)return;
 const cube=new T.BoxGeometry(1,1,1),mesh=new T.InstancedMesh(cube,mat,items.length),o=new T.Object3D();
 for(let i=0;i<items.length;i++){
   const b=items[i];o.position.set(b.x,b.y,b.z);o.scale.set(b.w,b.h,b.d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
   if(b.color!==undefined)mesh.setColorAt(i,new T.Color(b.color));
 }
 mesh.computeBoundingSphere();parent.add(mesh);
 if(outlineMat){
   const edges=new T.EdgesGeometry(cube),p=edges.attributes.position,v=new Float32Array(items.length*p.count*3);let c=0;
   for(const b of items)for(let i=0;i<p.count;i++){
     v[c++]=b.x+p.getX(i)*b.w;v[c++]=b.y+p.getY(i)*b.h;v[c++]=b.z+p.getZ(i)*b.d;
   }
   edges.dispose();const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(v,3));
   parent.add(new T.LineSegments(g,outlineMat));
 }
}
function buildArchive(parent,m,compact){
 const frames=[],drawers=[],hardware=[],lamps=[],vault=[];
 const add=(arr,x,y,z,w,h,d,color)=>arr.push({x,y,z,w,h,d,color});
 const f=(...a)=>add(frames,...a),dr=(...a)=>add(drawers,...a),hw=(...a)=>add(hardware,...a),light=(...a)=>add(lamps,...a);
 const start=-6,end=-100,mid=(start+end)/2,len=start-end;
 f(0,-2.15,mid,9,.16,len);f(0,4.35,mid,9,.18,len);
 for(const side of [-1,1]){
   f(side*4.25,1.10,mid,.22,6.65,len);
   light(side*2.88,3.83,mid,.035,.035,len);
   f(side*3.13,4.01,mid,.16,.17,len);
 }
 const bays=compact?23:32,step=94/bays,rng=seeded(8261);
 for(let i=0;i<bays;i++){
   const z=start-i*step;
   for(const side of [-1,1]){
     f(side*3.54,.99,z,.44,6.10,.42);
     const zc=z-step*.50;
     f(side*3.66,.35,zc,1.02,4.80,step*.91);
     for(let row=0;row<8;row++){
       const y=-1.52+row*.55;
       for(let col=0;col<2;col++){
         const zz=zc+(col-.5)*step*.43,w=step*.40;
         dr(side*3.10,y,zz,.16,.48,w,[0x263645,0x293d48,0x20323f][Math.floor(rng()*3)]);
         // Each drawer has a paper label inset and a real recessed pull.
         hw(side*3.001,y+.115,zz,.032,.105,w*.40,0xc0c9c4);
         hw(side*2.969,y-.055,zz,.071,.062,w*.29,0x7694a8);
       }
     }
   }
   f(0,3.97,z,7.25,.25,.42);
   light(0,-2.057,z,6.40,.012,.021);
   if(i%3===0)for(const r of [2.78,2.95])for(let n=0;n<48;n++){
     const a=n*Math.PI/48,b=(n+1)*Math.PI/48;
     vault.push(r*Math.cos(a),.90+r*Math.sin(a),z,r*Math.cos(b),.90+r*Math.sin(b),z);
   }
 }
 // The last gallery widens into a consultation room with desks, volumes,
 // and a monumental record at its far end. Nothing crosses the camera axis.
 const rm=-113;
 f(0,-2.15,rm,15,.16,26);f(0,7.0,rm,15,.18,26);
 f(0,2.45,-126.0,15,9.2,.22);
 for(const side of [-1,1]){
   f(side*7.4,2.45,rm,.20,9.2,26);
   light(side*6.05,4.3,rm,.035,.035,25.5);
   for(let i=0;i<6;i++){
     const z=-101.4-i*4;
     f(side*6.5,2.43,z,.46,8.75,.46);
     for(let row=0;row<8;row++){
       const y=-1.53+row*.87;
       f(side*6.88,y-.12,z-1.6,.95,.11,3.4);
       for(let col=0;col<10;col++){
         const h=.52+rng()*.22;
         dr(side*6.80,y+h*.5,z-.15-col*.325,.69,h,.235,[0x7794a7,0x3c596a,0x577486][Math.floor(rng()*3)]);
       }
     }
     if(i<5){
       f(side*3.45,-.91,z-1.4,2.35,.14,2.75);
       for(const dx of [-.90,.90])for(const dz of [-1.03,1.03])f(side*3.45+dx,-1.47,z-1.4+dz,.13,1.05,.13);
       hw(side*3.45,-.78,z-1.4,.78,.075,1.05,0xb8c6c6);
       light(side*3.45,.42,z-1.4,.76,.045,.30);
       f(side*3.45,-.20,z-1.4,.046,1.2,.046);
     }
   }
 }
 for(const z of [-102,-106,-110,-114,-118,-122,-125])for(const r of [5.92,6.12])for(let n=0;n<60;n++){
   const a=n*Math.PI/60,b=(n+1)*Math.PI/60;
   vault.push(r*Math.cos(a),.55+r*Math.sin(a),z,r*Math.cos(b),.55+r*Math.sin(b),z);
 }
 batch(parent,frames,m.frame,m.outline);batch(parent,drawers,m.instance,m.drawerEdge);batch(parent,hardware,m.hardware,null);batch(parent,lamps,m.lamp,null);
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(vault,3));parent.add(new T.LineSegments(g,m.vault));
 return {frames:frames.length,drawers:drawers.length,hardware:hardware.length};
}
function cabinet(parent,m){
 const halves=[];
 for(const side of [-1,1]){
   const g=new T.Group();parent.add(g);
   box(g,m.frame,1.65,3.16,1.25,0,-.43,0);
   const pull=new T.Group();g.add(pull);
   box(pull,m.cover,1.51,.64,1.22,0,.64,.65);
   box(pull,m.pages,1.30,.42,.76,0,.99,.61);
   for(let j=0;j<12;j++)box(pull,m.paperLine,1.23,.009,.73,0,.80+j*.027,.61);
   for(let j=0;j<4;j++){
     const y=-1.62+j*.50;
     box(g,m.drawer,1.51,.43,.075,0,y,.665);
     box(g,m.pages,.50,.105,.018,0,y+.105,.717);
     box(g,m.handle,.34,.061,.10,0,y-.045,.728);
   }
   box(g,m.frame,1.78,.13,1.39,0,1.23,0);
   const outline=new T.LineSegments(new T.EdgesGeometry(BOX),m.outline);outline.scale.set(1.65,3.16,1.25);outline.position.y=-.43;g.add(outline);
   halves.push({g,pull,side});
 }
 return {update(progress){
   const appear=smooth(.238,.292,progress),split=smooth(.344,.445,progress),insert=smooth(.31,.36,progress);
   for(const {g,pull,side} of halves){
     g.visible=appear>.001&&progress<.485;
     g.position.set(side*(.86+split*2.78),mix(-3.55,-.03,appear),mix(-.70,-5.7,split));
     g.rotation.y=side*split*Math.PI*.5;g.scale.setScalar(mix(.92,1,appear));
     pull.position.z=.83*(1-insert);
   }
 }};
}
export function mountGabrieleBibliographicScene(canvas,{onReady,onUnavailable}={}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
 const scene=new T.Scene();scene.background=new T.Color(palette.night);scene.fog=new T.FogExp2(palette.night,.024);
 const camera=new T.PerspectiveCamera(42,1,.05,160);
 const standard=(color,roughness=.8,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const basic=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const line=(color,opacity)=>new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false,toneMapped:false});
 const m={frame:basic(palette.frame),instance:basic(0xffffff),hardware:basic(0xffffff),lamp:basic(palette.lamp),
   outline:line(palette.edge,.49),drawerEdge:line(0x62899e,.32),vault:line(0x7197aa,.60),
   cover:standard(0x263c4b,.78),pages:standard(0xc8c3b5,.94),paperLine:standard(0x738a98,.89),paperEdge:line(0x6e7774,.42),
   drawer:standard(0x263c4b,.68),handle:standard(0x829eaa,.38,.56)};
 const hemi=new T.HemisphereLight(0xd0e0ec,0x202c36,1.15),key=new T.DirectionalLight(0xfff0dc,2.1),rim=new T.DirectionalLight(0xa6c8ef,1.2);
 key.position.set(-4,6,6);rim.position.set(4,3,-4);scene.add(hemi,key,rim);
 const textures=Array.from({length:6},(_,i)=>paperTexture(i));
 const book=makeBook(scene,m,textures),cards=makeCards(scene,m,textures),entry=cabinet(scene,m);
 const hall=new T.Group();scene.add(hall);
 buildArchive(hall,m,canvas.clientWidth<900);hall.visible=false;
 // A shared physical exhibit, not a second software dashboard.
 const finalRecord=new T.Group();finalRecord.position.set(0,.35,-121.4);hall.add(finalRecord);
 box(finalRecord,m.frame,3.25,.26,2.20,0,-2.22,0);
 box(finalRecord,m.frame,2.95,.16,1.98,0,-2.02,0);
 for(let i=0;i<3;i++){
   const face=new T.MeshStandardMaterial({map:textures[3+i],roughness:.88,metalness:0,side:T.DoubleSide});
   const card=new T.Group();finalRecord.add(card);
   card.position.set((i-1)*1.13,.14,Math.abs(i-1)*-.25);
   card.rotation.y=(1-i)*.30;
   box(card,m.pages,1.62,2.26,.04);
   plane(card,face,1.58,2.20,0,0,.023);
 }
 finalRecord.scale.setScalar(1.35);
 // The architecture is unlit like the existing library/museum portfolio;
 // local display lighting gives the paper its natural matte surface.
 const endLight=new T.PointLight(0xf1eadb,27,17,2);endLight.position.set(0,4.7,-116.5);hall.add(endLight);
 let progress=0,cursor={x:0,y:0},visible=false,disposed=false,lost=false,ready=false,raf=0,w=0,h=0;
 const right=V(0,0,0),up=V(0,0,0),target=V(0,0,0),tone=new T.Color(),endTone=new T.Color(0x101e29);
 const schedule=()=>{if(!disposed&&!lost&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(draw);};
 function draw(){
   raf=0;if(!visible||disposed||lost||document.hidden)return;
   const cw=canvas.clientWidth,ch=canvas.clientHeight;if(!cw||!ch)return;
   const compact=cw<900,aspect=cw/ch;
   if(cw!==w||ch!==h){w=cw;h=ch;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,compact?1.15:1.55));renderer.setSize(w,h,false);}
   const p=clamp(progress);
   const a=smooth(.036,.090,p)*(1-smooth(.139,.177,p));
   const b=smooth(.164,.210,p)*(1-smooth(.260,.286,p));
   const c=smooth(.268,.312,p)*(1-smooth(.362,.413,p));
   const framing=clamp(a+b+c),side=a-b+c;
   const unfold=smooth(.008,.113,p),turn=smooth(.115,.190,p);
   const extract=smooth(.139,.224,p),store=smooth(.296,.377,p),vanish=smooth(.247,.320,p);
   const fit=compact?Math.max(.66,Math.min(.94,aspect/.79)):.97;
   book.group.visible=p<.321;
   book.group.position.set(mix(-.83,0,unfold),.55-vanish*3.90,.18-vanish*1.1);
   book.group.rotation.set(-.11+.10*unfold,-.52+.62*unfold+cursor.x*.08,0);
   book.group.scale.setScalar(fit*(1.16-.24*extract));
   book.update(unfold,turn);
   for(let i=0;i<cards.length;i++){
     const g=cards[i],j=i-1;
     const fan=smooth(.159+i*.012,.240+i*.012,p);
     g.visible=fan>.001&&store<.999;
     g.position.set(mix(.55,j*1.42,fan)+store*j*.05,mix(.51,.68+Math.abs(j)*.12,fan)-store*1.26,
       mix(.40,1.02-Math.abs(j)*.24,fan)-store*1.06);
     g.rotation.set(-.05-store*1.42, j*.28*fan, j*.07*fan);
     g.scale.setScalar(fit*(.56+.31*fan-.40*store));
   }
   entry.update(p);hall.visible=p>.293;
   const enter=smooth(.386,.505,p),walk=smooth(.505,1,p);
   const arrival=smooth(.84,.99,p);
   let angle=mix(.18,-.21,smooth(0,.38,p))+.10*a-.15*b+.10*c+cursor.x*.10*(1-enter);
   let radius=mix(10.3,8.50,unfold)+framing*(compact?1.0:.52);
   let x=Math.sin(angle)*radius,z=Math.cos(angle)*radius,y=.84+.35*b+.25*c+cursor.y*.25*(1-enter);
   // Continuous approach; entry objects clear the centre before crossing.
   x=mix(x,0,enter);z=mix(z,-2.2,enter);y=mix(y,.43,enter);
   if(p>.505){x=Math.sin(walk*Math.PI*5)*.09*Math.sin(walk*Math.PI);z=-2.2-113.8*walk;y=.43+.11*arrival;}
   camera.aspect=aspect;
   camera.fov=mix(compact?54:39,compact?62:46,enter)-arrival*2;
   camera.updateProjectionMatrix();camera.position.set(x,y,z);
   target.set(0,mix(.52,.46+arrival*.48,enter),mix(0,z-10,enter));camera.lookAt(target);
   if(framing>.001){
     const half=camera.position.distanceTo(target)*Math.tan(camera.fov*Math.PI/360);
     right.set(1,0,0).applyQuaternion(camera.quaternion);up.set(0,1,0).applyQuaternion(camera.quaternion);
     const truck=right.multiplyScalar(compact?0:-half*aspect*.45*side).addScaledVector(up,compact?-half*.41*framing:0);
     camera.position.add(truck);target.add(truck);camera.lookAt(target);
   }
   scene.background.copy(tone.setHex(palette.night).lerp(endTone,arrival*.65));scene.fog.color.copy(scene.background);
   renderer.render(scene,camera);
   if(!ready){ready=true;onReady?.();}
 }
 const resize=new ResizeObserver(()=>{w=0;schedule();});resize.observe(canvas);
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)schedule();else{cancelAnimationFrame(raf);raf=0;}},{rootMargin:"80px"});observer.observe(canvas);
 const visibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else schedule();};
 const onLost=e=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;onUnavailable?.();};
 const onRestored=()=>{lost=false;ready=false;w=0;schedule();};
 document.addEventListener("visibilitychange",visibility);canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onRestored);
 return {update(value,point={x:0,y:0}){progress=value;cursor=point;schedule();},dispose(){
   disposed=true;cancelAnimationFrame(raf);resize.disconnect();observer.disconnect();
   document.removeEventListener("visibilitychange",visibility);canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onRestored);
   const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry&&o.geometry!==BOX)gs.add(o.geometry);if(o.material)ms.add(o.material);});
   gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();
 }};
}
