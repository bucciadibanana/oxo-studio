import { Vector3 } from "three";

// Verified against rendered front/back and upright/inverted views.
// Keep the sculpture upright; turn its rear-facing source by 180 degrees.
export const ARTEC_ROLL = 0;
export const ARTEC_YAW = Math.PI;

export function normalizeRestorationGeometry(geo, { roll = ARTEC_ROLL, yaw = ARTEC_YAW } = {}){
  geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new Vector3());
  // Normalize the longest dimension into the vertical axis of the scene.
  if(size.z>size.y&&size.z>size.x)geo.rotateX(-Math.PI/2);
  else if(size.x>size.y&&size.x>size.z)geo.rotateZ(Math.PI/2);
  // Model-specific orientation is shared by the poster and WebGL scene.
  // Apply it before sampling so all representations use the same coordinate system.
  geo.rotateZ(roll);
  geo.rotateY(yaw);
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
