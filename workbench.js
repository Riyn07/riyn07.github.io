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
  const t = (a,b) => es ? a : b;
  const sections = {home:'main',projects:'projects',skills:'skills',journal:'journal',about:'about',experience:'experience',education:'education',credentials:'education'};
  const labels = {home:t('Inicio','Home'),projects:t('Proyectos','Projects'),skills:t('Tecnologías','Skills'),journal:t('Diario de desarrollo','Development journal'),about:t('Sobre mí','About me'),experience:t('Experiencia','Experience'),education:t('Formación','Education'),credentials:t('Certificaciones','Credentials'),cv:t('Descargar CV','Download CV'),contact:'LinkedIn',github:'GitHub',help:t('Ayuda de terminal','Terminal help'),clear:t('Limpiar terminal','Clear terminal')};
  const commands = Object.keys(labels);
  const history = [];
  let cursor = 0, draft = '';
  const write = value => {const p=document.createElement('p');p.textContent=value;output.append(p);};
  const cv = document.querySelector('a[download]');
  function run(command) {
    if (!command) return;
    if (history.at(-1)!==command) history.push(command);
    if (history.length>100) history.shift();
    cursor=history.length; draft='';
    if(command==='clear') {output.replaceChildren();return;}
    write('riyn07@workbench:~$ '+command);
    if(Object.hasOwn(sections,command)) {
      write(t('Abriendo sección…','Opening section…'));
      location.hash=sections[command];
    } else if(command==='help') write(commands.join(' · ')+' | Tab · ↑ ↓ · Ctrl+K');
    else if(command==='cv' && cv) cv.click();
    else if(command==='contact'||command==='github') {
      const p=document.createElement('p'), a=document.createElement('a');
      a.href=command==='contact'?'https://www.linkedin.com/in/javier-gonzalez-dev/':'https://github.com/riyn07';
      a.textContent=labels[command]+' ↗';p.append(a);output.append(p);
    } else if(command==='exile') write(t('El conocimiento es el mejor objeto que puedes equipar.','Knowledge is the best item you can equip.'));
    else if(command==='whoami') write(t('Javier González / RIYN07 · Desarrollador back-end junior · PHP, Laravel, SQL','Javier González / RIYN07 · Junior back-end developer · PHP, Laravel, SQL'));
    else if(command==='git log') {
      document.querySelectorAll('.career-timeline .experience-card').forEach(card=>write(card.querySelector('.status').textContent+' | '+card.querySelector('h3').textContent));
    }
    else if(command==='sudo'||command.startsWith('sudo ')) write(t('Permiso denegado. Ni siquiera aquí se saltan los roles.','Permission denied. Even here, roles are enforced.'));
    else if(command==='42') write(t('La respuesta no sustituye a las pruebas.','The answer is no substitute for tests.'));
    else write(t('Comando desconocido. Escribe help.','Unknown command. Type help.'));
    while(output.children.length>40) output.firstElementChild.remove();
    output.scrollTop=output.scrollHeight;
  }
  form.addEventListener('submit', event=>{event.preventDefault();const command=input.value.trim().toLowerCase();input.value='';run(command);});
  input.addEventListener('keydown',event=>{
    if(event.key==='Tab'&&!event.shiftKey&&input.value.trim()) {
      const matches=commands.filter(c=>c.startsWith(input.value.trim().toLowerCase()));
      if(matches.length===1&&matches[0]!==input.value){event.preventDefault();input.value=matches[0];}
      else if(matches.length>1){event.preventDefault();write(matches.join(' · '));output.scrollTop=output.scrollHeight;}
    } else if(event.key==='ArrowUp'||event.key==='ArrowDown') {
      if(!history.length)return;
      event.preventDefault();if(cursor===history.length)draft=input.value;
      cursor=Math.max(0,Math.min(history.length,cursor+(event.key==='ArrowUp'?-1:1)));
      input.value=cursor===history.length?draft:history[cursor];
    }
  });
  const sequence=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let progress=0, secretTimer;
  document.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.target.closest('input,textarea,select,[contenteditable],dialog')) return;
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    progress=key===sequence[progress]?progress+1:key===sequence[0]?1:0;
    if(progress!==sequence.length)return;
    progress=0;
    write(t('Secuencia descubierta. Bienvenido, exiliado.','Sequence discovered. Welcome, exile.'));
    while(output.children.length>40)output.firstElementChild.remove();
    output.scrollTop=output.scrollHeight;
    const schematic=canvas?.closest('.schematic');
    if(schematic){schematic.classList.add('secret-active');clearTimeout(secretTimer);secretTimer=setTimeout(()=>schematic.classList.remove('secret-active'),2400);}
  });
  const dialog=document.getElementById('command-palette');
  const trigger=document.getElementById('command-trigger');
  const search=document.getElementById('command-search');
  const results=document.getElementById('command-results');
  let matches=[], selected=0, previousFocus;
  function render(){
    const query=search.value.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
    matches=commands.filter(c=>(c+' '+labels[c]).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').includes(query));
    selected=0;results.replaceChildren();
    matches.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='command-option';b.id='command-option-'+i;b.setAttribute('role','option');const label=document.createElement('span'),code=document.createElement('kbd');label.textContent=labels[c];code.textContent=c;b.append(label,code);b.addEventListener('click',()=>choose(c));results.append(b);});
    if(!matches.length){const p=document.createElement('p');p.textContent=t('Sin resultados','No results');results.append(p);}
    highlight();
  }
  function highlight(){
    [...results.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-selected',String(i===selected)));
    if(matches.length){search.setAttribute('aria-activedescendant','command-option-'+selected);results.children[selected].scrollIntoView({block:'nearest'});}else search.removeAttribute('aria-activedescendant');
  }
  function open(){if(dialog.open)return;previousFocus=document.activeElement;dialog.showModal();search.value='';render();search.focus();}
  function choose(c){dialog.close();if(c==='contact'||c==='github'){location.href=c==='contact'?'https://www.linkedin.com/in/javier-gonzalez-dev/':'https://github.com/riyn07';}else{run(c);if(c==='help'||c==='clear')input.focus();}}
  trigger.addEventListener('click',open);
  dialog.querySelector('.command-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{search.setAttribute('aria-expanded','false');previousFocus?.focus({preventScroll:true});});
  search.addEventListener('focus',()=>search.setAttribute('aria-expanded','true'));
  search.addEventListener('input',render);
  search.addEventListener('keydown',e=>{if(!matches.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();selected=(selected+matches.length+(e.key==='ArrowDown'?1:-1))%matches.length;highlight();}else if(e.key==='Enter'){e.preventDefault();choose(matches[selected]);}});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(dialog.open)dialog.close();else open();}});
}
