const shots = [...document.querySelectorAll('.shot')];
const filters = [...document.querySelectorAll('.filter')];
const viewer = document.querySelector('#lightbox');
const photo = document.querySelector('#light-image');
const count = document.querySelector('#count');
const label = document.documentElement.lang === 'es' ? 'capturas' : 'screenshots';
let visible = shots, index = 0, trigger;

function filterShots(group) {
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === group));
  visible = shots.filter(shot => {
    shot.hidden = group !== 'all' && shot.dataset.group !== group;
    return !shot.hidden;
  });
  count.textContent = visible.length + ' ' + label;
  const url = new URL(location.href);
  if (group === 'all') url.searchParams.delete('group');
  else url.searchParams.set('group', group);
  const target = document.querySelector('#language');
  target.search = url.search;
  target.hash = 'gallery';
  url.hash = 'gallery';
  try { history.replaceState(null, '', url); } catch { /* Local file preview */ }
}
for (const button of filters) button.onclick = () => filterShots(button.dataset.filter);
const group = new URLSearchParams(location.search).get('group');
if (filters.some(b => b.dataset.filter === group)) filterShots(group);

function show(i) {
  index = (i + visible.length) % visible.length;
  const link = visible[index].querySelector('a');
  photo.src = document.querySelector('#original').href = link.href;
  photo.alt = document.querySelector('#light-title').textContent = link.dataset.title;
  document.querySelector('#position').textContent = (index + 1) + ' / ' + visible.length;
}
for (const shot of shots) {
  shot.querySelector('a').onclick = event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = event.currentTarget;
    show(visible.indexOf(shot));
    viewer.showModal();
  };
}
document.querySelector('.close').onclick = () => viewer.close();
document.querySelector('#prev').onclick = () => show(index - 1);
document.querySelector('#next').onclick = () => show(index + 1);
viewer.onkeydown = event => {
  if (['ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault();
    show(index + (event.key === 'ArrowLeft' ? -1 : 1));
  }
};
viewer.onclick = event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
};
viewer.onclose = () => trigger?.focus();
