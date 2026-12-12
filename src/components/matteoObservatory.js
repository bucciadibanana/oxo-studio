import * as T from "three";
import { createGalleryEntrance } from "./matteoShaderTunnel.js";
import { createPhysicalExhibit } from "./matteoObservatoryFX.js";
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x);};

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
 const entrance=createGalleryEntrance(scene);
 const displays=new T.Group();entrance.group.add(displays);
 const exhibits=entrance.niches.map(n=>{
   const exhibit=createPhysicalExhibit(displays,n.kind);
   exhibit.mesh.position.set(n.x,n.y,n.z);
   exhibit.mesh.scale.setScalar(1.0);
   exhibit.mesh.rotation.y=0;
   exhibit.leader.visible=false;
   return {...exhibit,kind:n.kind};
 });
 return {
   update({time,progress,intro,shots,compact}){
     // The first anatomical reveal is isolated. The architecture emerges
     // around it as the editorial sequence begins, and remains physically
     // joined to the corridor during the downward camera movement.
     // Reveal the room during the final part of the anatomical scan,
     // then bring its architecture to full visibility with the first title.
     const arrival=smooth((intro-.34)/.66)*(.65+.35*smooth(progress/.075));
     const leaving=1-smooth((progress-.575)/.095);
     const alpha=arrival*leaving;
     const opening=unit((progress-.225)/.205);
     entrance.update(alpha,opening,Math.max(intro*.65,unit(progress/.16)));
     displays.visible=alpha>.01&&!compact;
     if(!displays.visible)return;
     for(const exhibit of exhibits){
       const weight=shots[Math.floor(exhibit.kind/2)]||0;
       exhibit.mesh.visible=true;
       exhibit.leader.visible=false;
       exhibit.update(time,alpha*(.48+.38*weight),1);
     }
   },
   dispose(){exhibits.forEach(exhibit=>exhibit.tex.dispose());}
 };
}
