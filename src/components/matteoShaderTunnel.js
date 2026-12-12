import * as T from "three";

// OXO / DATA GALLERY
// Direct architectural adaptation of museumJourneyScene.js and
// libraryJourneyScene.js: dark solid geometry, blue-grey edge outlines,
// illuminated rails, a straight axial corridor and a monumental final hall.
// Local gallery -Z is rotated into the existing brain journey's world -Y.
export const SHAFT_LENGTH=142;
const ENTRY_Y=-1.99,TAU=Math.PI*2;
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
export function shaftCenter(d){return new T.Vector3(0,ENTRY_Y-d,0);}
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}

// Define all volumes in the same readable gallery coordinates as Musei.
// The passage remains open: no door, ceiling slab or prop crosses its axis.
function architecture(mobile){
 const frames=[],walls=[],racks=[],lamps=[],accents=[],arches=[];
 const add=(arr,x,y,z,w,h,d,color)=>arr.push({x,y,z,w,h,d,color});
 const frame=(...args)=>add(frames,...args);
 const wall=(...args)=>add(walls,...args);
 const rack=(...args)=>add(racks,...args);
 const lamp=(...args)=>add(lamps,...args);
 const accent=(...args)=>add(accents,...args);
 const rand=seeded(8261);
 // The entrance echoes the original Museum portico. Two open archways are
 // followed by the regular bays, all in the same dark architectural palette.
 for(const z of [-.65,-2.5,-6.5]){
   for(const side of [-1,1]){
     frame(side*3.1,-.05,z,.60,6.15,.85);
     frame(side*3.1,-3.04,z,.94,.33,1.04);
     frame(side*3.1,2.95,z,1.04,.35,1.04);
     lamp(side*2.78,-.03,z+.43,.022,5.25,.025);
     frame(0,side*3.24,z,6.55,.38,.85);
   }
 }
 // The entire shaft is a square architectural gallery, not a twisting
 // tube. Its walls, cross members and repeated bays create the strong
 // one-point perspective of Biblioteche and Musei.
 const start=-6.5,end=-108,mid=(start+end)/2,len=start-end;
 wall(0,-3.36,mid,8.2,.18,len);
 wall(0,3.36,mid,8.2,.18,len);
 for(const side of [-1,1]){
   wall(side*4.05,0,mid,.18,6.9,len);
   // Continuous edge and ceiling lights directly recall both portfolio halls.
   for(const y of [-2.84,2.84]){
     frame(side*2.91,y,mid,.18,.18,len);
     lamp(side*2.79,y,mid,.025,.025,len);
   }
 }
 // Keep the density close to the library scene, but use rack units,
 // recessed equipment, patch panels and cable channels instead of books.
 const bays=mobile?23:34,step=101/bays;
 for(let i=0;i<bays;i++){
   const z=-7.8-i*step;
   for(const side of [-1,1]){
     frame(side*3.22,0,z,.42,6.3,.46);
     frame(side*3.22,-2.94,z,.77,.39,.83);
     frame(side*3.22,2.93,z,.81,.28,.84);
     const zc=z-step*.50;
     // Equipment sits against the wall, leaving a clear 5.4-unit aisle.
     rack(side*3.52,-.13,zc,.86,4.92,step*.86,0x182530);
     frame(side*3.05,-2.68,zc,.12,.17,step*.86);
     frame(side*3.05,2.43,zc,.12,.15,step*.86);
     for(const edge of [-1,1])frame(side*3.05,-.10,zc+edge*step*.40,.12,4.98,.09);
     const units=mobile?6:9;
     for(let level=0;level<units;level++){
       const y=-2.18+level*(4.27/(units-1));
       const tint=[0x182530,0x1d303e,0x20323d][Math.floor(rand()*3)];
       rack(side*3.015,y,zc,.12,.37,step*.69,tint);
       // Ventilation and individual status lamps are actual volumes.
       const vents=mobile?3:6;
       for(let v=0;v<vents;v++){
         rack(side*2.944,y,zc-step*.25+step*.50*(v+.5)/vents,.022,.15,step*.043,0x0c1720);
       }
       accent(side*2.933,y+.10,zc+step*.27,.028,.034,.052,level%4===0?0xa9dce6:0x508298);
     }
     lamp(side*2.78,2.62,zc,.035,.035,step*.82);
     frame(side*3.18,-2.79,zc,.60,.12,step*.94);
   }
   for(const y of [-3.02,3.02])frame(0,y,z,6.48,.24,.46);
   // Floor joints and an understated ceiling grid run across the bays.
   for(const y of [-3.245,3.245])accent(0,y,z,7.77,.018,.022,0x7197aa);
   if(i%4===0){
     // Vault profiles are borrowed from the museum's actual architectural ribs.
     for(const r of [2.93,3.08]){
       for(let j=0;j<48;j++){
         const a=Math.PI*j/48,b=Math.PI*(j+1)/48;
         arches.push(Math.cos(a)*r,-.08+Math.sin(a)*r,z,Math.cos(b)*r,-.08+Math.sin(b)*r,z);
       }
     }
   }
 }
 // At the end the corridor expands into a genuine double-height data hall.
 // Return walls frame the entrance without closing the central passage.
 const roomStart=-108,roomEnd=-143,roomMid=(roomStart+roomEnd)/2;
 wall(0,-6.30,roomMid,14,.18,35);
 wall(0,6.30,roomMid,14,.18,35);
 wall(0,0,roomEnd,14,12.6,.24);
 for(const side of [-1,1]){
   wall(side*6.93,0,roomMid,.18,12.6,35);
   wall(side*5.45,0,roomStart,3.05,12.6,.30);
   for(const y of [-4.6,4.6])wall(0,y,roomStart,7.5,3.15,.30);
   for(let j=0;j<7;j++){
     const z=-110.3-j*4.6;
     frame(side*5.80,0,z,.64,11.50,.69);
     for(const y of [-5.67,5.67])frame(side*5.80,y,z,1.16,.52,1.13);
     if(j<6){
       // Wide, recessed glass/equipment cabinets in the final gallery.
       rack(side*6.25,0,z-2.10,.88,8.4,3.8,0x1a2835);
       for(let k=0;k<10;k++){
         const y=-3.6+k*.8;
         rack(side*5.75,y,z-2.10,.12,.53,3.48,0x233541);
         accent(side*5.66,y+.13,z-2.10+1.40,.028,.045,.080,0x90d3e2);
       }
       lamp(side*5.67,4.48,z-2.10,.043,.045,3.58);
     }
   }
   for(const y of [-5.36,5.36]){
     frame(side*5.35,y,roomMid,.19,.19,34);
     lamp(side*5.22,y,roomMid,.038,.038,34);
   }
 }
 for(const z of [-111,-117,-123,-129,-135,-141]){
   for(const r of [5.82,6.04])for(let i=0;i<64;i++){
     const a=Math.PI*i/64,b=Math.PI*(i+1)/64;
     arches.push(Math.cos(a)*r,-.12+Math.sin(a)*r,z,Math.cos(b)*r,-.12+Math.sin(b)*r,z);
   }
   for(const y of [-6.18,6.18])accent(0,y,z,13.8,.02,.025,0x7197aa);
 }
 // Final focal point: a physical data core at the far end of the hall.
 // It uses the point-cloud visual language of the sculpture finale in Musei.
 return {frames,walls,racks,lamps,accents,arches};
}
function batch(parent,geometry,data,material,outlined){
 if(!data.length)return null;
 const dummy=new T.Object3D(),mesh=new T.InstancedMesh(geometry,material,data.length);
 for(let i=0;i<data.length;i++){
   const v=data[i];dummy.position.set(v.x,v.y,v.z);dummy.scale.set(v.w,v.h,v.d);dummy.updateMatrix();
   mesh.setMatrixAt(i,dummy.matrix);
   if(v.color!==undefined)mesh.setColorAt(i,new T.Color(v.color));
 }
 mesh.computeBoundingSphere();parent.add(mesh);
 if(outlined){
   const outline=new T.EdgesGeometry(geometry),p=outline.attributes.position;
   const vertices=new Float32Array(data.length*p.count*3);let cursor=0;
   for(const v of data)for(let i=0;i<p.count;i++){
     vertices[cursor++]=v.x+p.getX(i)*v.w;vertices[cursor++]=v.y+p.getY(i)*v.h;vertices[cursor++]=v.z+p.getZ(i)*v.d;
   }
   outline.dispose();
   const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(vertices,3));
   parent.add(new T.LineSegments(g,outlined));
 }
 return mesh;
}
function dataCore(parent,materials,mobile){
 const g=new T.Group();g.position.z=-138.4;parent.add(g);
 // Same base/point-cloud pairing used by the museum finale. Here the
 // sculpture is an abstract physical data core, not a second anatomical model.
 const base=new T.BoxGeometry(3.0,.38,2.65);
 const m=new T.Mesh(base,materials.frame);m.position.y=-3.24;g.add(m);
 const edges=new T.LineSegments(new T.EdgesGeometry(base),materials.edge);edges.position.copy(m.position);g.add(edges);
 const plinth=new T.Mesh(new T.BoxGeometry(2.52,.23,2.26),materials.frame);plinth.position.y=-2.94;g.add(plinth);
 const edge2=new T.LineSegments(new T.EdgesGeometry(plinth.geometry),materials.edge);edge2.position.copy(plinth.position);g.add(edge2);
 const cloudGroup=new T.Group();cloudGroup.position.y=-.22;g.add(cloudGroup);
 const points=[],colors=[],rng=seeded(329),tint=new T.Color(),count=mobile?12000:26000;
 // Layered chamfered cuboid surface with a second hollow shell.
 for(let i=0;i<count;i++){
   const face=Math.floor(rng()*6),a=rng()*2-1,b=rng()*2-1,sgn=face%2?1:-1;
   let p=[a,b,sgn];if(face<2)p=[sgn,a,b];else if(face<4)p=[a,sgn,b];
   const k=i%7===0?.73:1;
   const round=(Math.abs(p[0])**6+Math.abs(p[1])**6+Math.abs(p[2])**6)**(-1/6);
   const scale=1.87*k*round;points.push(p[0]*scale,p[1]*scale,p[2]*scale);
   tint.setHSL(.545+rng()*.045,.21+rng()*.20,.37+rng()*.36);colors.push(tint.r,tint.g,tint.b);
 }
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(points,3));geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
 const mat=new T.PointsMaterial({size:mobile?.019:.015,vertexColors:true,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:true});
 const cloud=new T.Points(geo,mat);cloudGroup.add(cloud);
 // The same subtle display light seen in the museum gallery.
 const halo=new T.Mesh(new T.RingGeometry(2.18,2.22,72),new T.MeshBasicMaterial({color:0x88c9dd,transparent:true,opacity:0,side:T.DoubleSide}));
 halo.rotation.x=-Math.PI/2;halo.position.y=-2.80;g.add(halo);
 return {update(time,travel,opacity){const reveal=smooth((travel-99)/23)*opacity;g.visible=reveal>.001;mat.opacity=reveal*.90;halo.material.opacity=reveal*.58;cloudGroup.rotation.y=time*.095;}};
}

// The observatory and gallery share the same architectural modules and
// coordinate system. The first gallery frame meets this deck at y=-2.215.
function entranceArchitecture(){
 const frames=[],walls=[],racks=[],lamps=[],accents=[],arches=[];
 const add=(arr,x,y,z,w,h,d,color)=>arr.push({x,y,z,w,h,d,color});
 const frame=(...args)=>add(frames,...args);
 const wall=(...args)=>add(walls,...args);
 const lamp=(...args)=>add(lamps,...args);
 const accent=(...args)=>add(accents,...args);
 const deckY=-2.33,outer=15,openingX=3.35,openingZ=3.45;
 // Four structural slabs leave a genuine unobstructed shaft opening.
 for(const side of [-1,1]){
   wall(side*(outer+openingX)/2,deckY,0,outer-openingX,.22,outer*2);
   wall(0,deckY,side*(outer+openingZ)/2,openingX*2,.22,outer-openingZ);
   frame(side*3.39,-2.23,0,.12,.045,7.02);
   frame(0,-2.23,side*3.49,6.90,.045,.12);
   lamp(side*3.47,-2.195,0,.026,.016,7.05);
   lamp(0,-2.195,side*3.57,6.96,.016,.026);
 }
 // Floor joints stop at the square opening. No plane covers the tunnel.
 for(let i=-8;i<=8;i++){
   const x=i*1.72;
   if(Math.abs(x)<openingX+.04){
     for(const side of [-1,1])accent(x,-2.215,side*(outer+openingZ)/2,.016,.012,outer-openingZ,0x7197aa);
   }else accent(x,-2.215,0,.016,.012,29.9,0x7197aa);
   const z=i*1.72;
   if(Math.abs(z)<openingZ+.04){
     for(const side of [-1,1])accent(side*(outer+openingX)/2,-2.213,z,outer-openingX,.012,.016,0x7197aa);
   }else accent(0,-2.213,z,29.9,.012,.016,0x7197aa);
 }
 // Open-front exhibition chamber, using the museum gallery's recessed
 // wall bays, columns and understated horizontal lighting.
 wall(0,2.25,-13.65,29.6,9.0,.22);
 wall(0,6.78,0,29.6,.18,27.5);
 for(const side of [-1,1]){
   wall(side*14.75,2.25,0,.20,9.0,27.5);
   for(const z of [-11.6,-7.2,-2.8,1.6,6.0,10.4]){
     frame(side*14.0,2.20,z,.53,8.85,.64);
     frame(side*14.0,-1.92,z,.97,.55,1.13);
     frame(side*14.0,6.34,z,1.04,.36,1.20);
     lamp(side*13.70,5.92,z-1.6,.035,.035,3.15);
   }
   for(const x of [3.7,7.9,12.1]){
     frame(side*x,2.22,-13.18,.56,8.92,.68);
     frame(side*x,-1.96,-13.18,.94,.46,1.04);
     frame(side*x,6.37,-13.18,1.01,.36,1.08);
   }
   lamp(side*13.57,5.9,0,.042,.042,26.5);
   frame(side*13.75,6.15,0,.17,.22,26.8);
 }
 for(const x of [-10.2,-5.7,0,5.7,10.2]){
   frame(x,6.47,0,.32,.38,26.7);
   lamp(x,6.235,0,.038,.038,26.2);
 }
 // Solid arch profiles support the actual roof; the inner illuminated
 // curve belongs to the stone arch rather than floating in the room.
 const portals=[
   {z:-4.75,r:4.72,spring:.54},
   {z:-8.75,r:5.48,spring:.52},
   {z:-12.50,r:5.88,spring:.46}
 ];
 // Recessed display cabinets for actual 3D technical objects.
 const niches=[];
 for(const side of [-1,1])for(let i=0;i<3;i++){
   const x=side*(5.2+i*3.0),z=-12.92;
   frame(x,-1.12,z,2.35,.17,.75);
   frame(x,1.5,z,2.35,.14,.75);
   frame(x,.18,z-0.47,2.33,2.65,.14);
   for(const s of [-1,1])frame(x+s*1.19,.18,z,.12,2.65,.68);
   lamp(x,1.40,z+.24,1.95,.035,.035);
   niches.push({x,y:-.39,z:z+.25,kind:(side<0?0:3)+i});
 }
 return {frames,walls,racks,lamps,accents,arches,niches,portals};
}
function galleryMaterials(){
 const basic=(color,opacity=1,extra={})=>new T.MeshBasicMaterial({color,opacity:0,transparent:true,depthWrite:false,userData:{baseOpacity:opacity},...extra});
 const line=(color,opacity)=>new T.LineBasicMaterial({color,opacity:0,transparent:true,depthWrite:false,userData:{baseOpacity:opacity}});
 return {
   wall:basic(0x0b141c),frame:basic(0x142029),rack:basic(0xffffff),
   lamp:basic(0x91cfff,.82),accent:basic(0xffffff,.72),
   edge:line(0x7197aa,.52),equipmentEdge:line(0x62899e,.33),vault:line(0x7197aa,.58)
 };
}
function setGalleryOpacity(materials,reveal){
 for(const mat of Object.values(materials)){
   mat.opacity=mat.userData.baseOpacity*reveal;
   if(mat.isMeshBasicMaterial)mat.depthWrite=reveal>.93;
 }
}
function buildGallery(parent,data,materials){
 const cube=new T.BoxGeometry(1,1,1);
 batch(parent,cube,data.walls,materials.wall,materials.edge);
 batch(parent,cube,data.frames,materials.frame,materials.edge);
 batch(parent,cube,data.racks,materials.rack,materials.equipmentEdge);
 batch(parent,cube,data.lamps,materials.lamp,null);
 batch(parent,cube,data.accents,materials.accent,null);
 const arches=new T.BufferGeometry();arches.setAttribute("position",new T.Float32BufferAttribute(data.arches,3));
 parent.add(new T.LineSegments(arches,materials.vault));
}
// An arch is one extruded open profile, including its two supporting
// piers. The luminous inner reveal follows the same analytic curve.
function solidPortal(parent,spec,materials){
 const {z,r,spring}=spec,inner=r-.32,base=-2.215,depth=.34;
 const shape=new T.Shape();
 shape.moveTo(r,base);shape.lineTo(r,spring);
 shape.absarc(0,spring,r,0,Math.PI,false);
 shape.lineTo(-r,base);shape.lineTo(-inner,base);
 shape.lineTo(-inner,spring);shape.absarc(0,spring,inner,Math.PI,0,true);
 shape.lineTo(inner,base);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:48,steps:1});
 const mesh=new T.Mesh(geo,materials.frame);mesh.position.z=z-depth*.5;parent.add(mesh);
 const edge=new T.LineSegments(new T.EdgesGeometry(geo,24),materials.edge);
 edge.position.copy(mesh.position);parent.add(edge);
 const points=[new T.Vector3(inner,base,z+depth*.5+.009),new T.Vector3(inner,spring,z+depth*.5+.009)];
 for(let i=1;i<=96;i++){
   const a=Math.PI*i/96;
   points.push(new T.Vector3(inner*Math.cos(a),spring+inner*Math.sin(a),z+depth*.5+.009));
 }
 points.push(new T.Vector3(-inner,base,z+depth*.5+.009));
 const light=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x9bd6ef,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
 parent.add(light);
 return light;
}
// Two shallow architectural deck panels slide along the existing floor,
// using the same materials, rather than a separate decorative door model.
// The clear opening is the original 6.70 x 6.90 aperture.
function apertureDeck(parent,materials){
 const leaves=[];
 for(const side of [-1,1]){
   const leaf=new T.Group();parent.add(leaf);
   const cube=new T.BoxGeometry(1,1,1);
   const slabs=[{x:0,y:-2.29,z:0,w:3.34,h:.18,d:6.88}];
   const inlays=[{x:-side*1.56,y:-2.19,z:0,w:.032,h:.013,d:6.75}];
   const joints=[];
   for(const z of [-2.30,-1.15,0,1.15,2.30])joints.push({x:0,y:-2.191,z,w:3.27,h:.012,d:.016,color:0x547b91});
   batch(leaf,cube,slabs,materials.frame,materials.edge);
   batch(leaf,cube,inlays,materials.lamp,null);
   batch(leaf,cube,joints,materials.accent,null);
   leaves.push({leaf,side});
 }
 return {update(progress,opacity){
   const open=smooth(progress);
   for(const {leaf,side} of leaves){
     leaf.position.x=side*(1.677+3.51*open);
     leaf.visible=opacity>.002&&open<.999;
   }
 }};
}

export function createGalleryEntrance(parent){
 const group=new T.Group();parent.add(group);
 const data=entranceArchitecture(),materials=galleryMaterials();
 buildGallery(group,data,materials);
 const portals=data.portals.map(spec=>solidPortal(group,spec,materials));
 const deck=apertureDeck(group,materials);
 group.visible=false;
 return {group,niches:data.niches,update(alpha,opening=0,sequence=0){
   const reveal=unit(alpha);group.visible=reveal>.002;
   setGalleryOpacity(materials,reveal);
   deck.update(opening,reveal);
   portals.forEach((light,i)=>{
     const lit=smooth((sequence-i*.085)/.45);
     light.material.opacity=reveal*(.23+.61*lit);
   });
 }};
}

export function createMatteoShaderTunnel(parent){
 const group=new T.Group();parent.add(group);
 const gallery=new T.Group();gallery.position.y=ENTRY_Y;gallery.rotation.x=-Math.PI/2;group.add(gallery);
 const mobile=typeof window!=="undefined"&&window.innerWidth<900;
 const data=architecture(mobile),materials=galleryMaterials();
 buildGallery(gallery,data,materials);
 const core=dataCore(gallery,materials,mobile);
 return {group,update(time,travel,open=1){
   const reveal=smooth(open);
   setGalleryOpacity(materials,reveal);
   core.update(time,travel,reveal);
 }};
}
