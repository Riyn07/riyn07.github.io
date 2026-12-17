(() => {
  const shots=[...document.querySelectorAll('.shot')], filters=[...document.querySelectorAll('.filter')], count=document.querySelector('#count');
  const dialog=document.querySelector('#lightbox'), photo=document.querySelector('#light-image'), title=document.querySelector('#light-title'), position=document.querySelector('#position');
  let visible=shots, index=0, trigger=null;
  function show(i){index=(i+visible.length)%visible.length;const link=visible[index].querySelector('a');photo.src=link.href;photo.alt=link.dataset.title;title.textContent=link.dataset.title;position.textContent=`${index+1} / ${visible.length}`;}
  filters.forEach(btn=>btn.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));visible=shots.filter(s=>{s.hidden=btn.dataset.filter!=='all'&&s.dataset.group!==btn.dataset.filter;return !s.hidden;});count.textContent=`${visible.length} screenshots`;}));
  shots.forEach(s=>s.querySelector('a').addEventListener('click',e=>{if(!dialog.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();trigger=e.currentTarget;show(visible.indexOf(s));dialog.showModal();}));
  document.querySelector('.close').addEventListener('click',()=>dialog.close());document.querySelector('#prev').addEventListener('click',()=>show(index-1));document.querySelector('#next').addEventListener('click',()=>show(index+1));
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}if(e.key==='ArrowRight'){e.preventDefault();show(index+1);}});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>trigger?.focus());
})();
