const language = document.getElementById('language');
function syncSection() {
  const section = location.hash.slice(1);
  if (!language) return;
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
  const all = bands.flatMap(b => b.points);
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = Math.min(canvas.width * .88 / (maxX-minX), canvas.height * .88 / (maxY-minY));
  ctx.translate(canvas.width/2, canvas.height/2);
  ctx.scale(scale, scale);
  ctx.translate(-(minX+maxX)/2, -(minY+maxY)/2);
  ctx.lineWidth=1.65/scale;
  for (const {depth,points} of bands.sort((a,b)=>a.depth-b.depth)) {
    const light=(depth+1.18)/2.36;
    ctx.beginPath();
    for(const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fillStyle='rgba(16,17,14,.14)';
    ctx.fill();
    ctx.strokeStyle='hsla(39,48%,'+(30+light*43)+'%,.9)';
    ctx.stroke();
  }
}

const form = document.getElementById('terminal-form');
if (form) {
  const input = document.getElementById('terminal-input');
  const output = document.getElementById('terminal-output');
  const es = document.documentElement.lang === 'es';
  const sections = {projects:'projects',skills:'skills',about:'about'};
  const write = (value) => {const p=document.createElement('p');p.textContent=value;output.append(p);};
  form.addEventListener('submit', event => {
    event.preventDefault();
    const command=input.value.trim().toLowerCase();input.value='';
    if (!command) return;
    if (command==='clear') {output.replaceChildren();return;}
    write('riyn07@workbench:~$ '+command);
    if (Object.hasOwn(sections,command)) {
      write(es?'Abriendo sección…':'Opening section…');
      location.hash=sections[command];
    } else if(command==='help') write('help · projects · skills · about · contact · clear');
    else if(command==='contact') {
      const p=document.createElement('p');const a=document.createElement('a');a.href='https://www.linkedin.com/in/javier-gonzalez-dev/';a.textContent='LinkedIn ↗';p.append(a);output.append(p);
    } else if(command==='exile') write(es?'El conocimiento es el mejor objeto que puedes equipar.':'Knowledge is the best item you can equip.');
    else write(es?'Comando desconocido. Escribe help.':'Unknown command. Type help.');
    while(output.children.length>40) output.firstElementChild.remove();
    output.scrollTop=output.scrollHeight;
  });
}
