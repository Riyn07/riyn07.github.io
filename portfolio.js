const language = document.getElementById('language');
function syncSection() {
  const section = location.hash.slice(1);
  language.hash = document.getElementById(section) ? section : '';
}
syncSection();
window.addEventListener('hashchange', syncSection);

// Draw a trefoil from cross-sections perpendicular to the curve.
const canvas = document.getElementById('knot');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const {sin, cos, PI, hypot} = Math;
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  const unit = vector => vector.map(n => n/hypot(...vector));
  const curve = t => [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.18*sin(3*t)];
  const bands = [];
  for(let i=0;i<196;i++) {
    const t = i*PI/98;
    const center = curve(t);
    const tangent = unit(curve(t+.001).map((v,j)=>v-center[j]));
    const normal = unit(cross(tangent,[0,0,1]));
    const binormal = cross(normal,tangent);
    const points=[];
    for(let k=0;k<52;k++) {
      const angle=k*PI/26;
      const [x,y,z] = center.map((v,j)=>v+.69*(normal[j]*cos(angle)+binormal[j]*sin(angle)));
      points.push([575+143*(x*.966-y*.259),533+143*(y*.966+x*.259),z]);
    }
    bands.push({depth:center[2],points});
  }
  ctx.lineWidth=1.65;
  for (const {depth,points} of bands.sort((a,b)=>a.depth-b.depth)) {
    const light=(depth+1.18)/2.36;
    ctx.beginPath();
    for(const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fillStyle='rgba(6,23,36,.14)';
    ctx.fill();
    ctx.strokeStyle='hsla('+(205-light*39)+',83%,'+(42+light*31)+'%,.9)';
    ctx.stroke();
  }
}
