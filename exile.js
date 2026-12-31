// Colours the code, opens one file at a time and draws the example tree.
// Without JavaScript the page still shows every fragment in full.
const WORDS = 'as|async|await|break|const|continue|else|export|false|for|from|function|if|import|let|new|null|of|return|test|true|type|undefined|while|yield';
const TOKENS = {
  code: new RegExp('(?<c>\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/)|(?<s>\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`)|(?<k>\\b(?:' + WORDS + ')\\b)|(?<n>(?<![\\w$])(?:\\d[\\d_]*(?:\\.\\d+)?|\\.\\d+)\\b)|(?<f>[\\w$]+(?=\\())', 'g'),
  css: /(?<c>\/\*[\s\S]*?\*\/)|(?<s>"[^"]*")|(?<k>@[\w-]+)|(?<n>(?<![\w-])#[\da-f]{3,8}\b|(?<![\w#-])(?:\d+(?:\.\d+)?|\.\d+)(?:rem|px|dvh|vw|fr|%)?)|(?<f>[\w-]+(?=:\s)|[\w-]+(?=\())/gi,
};
for (const code of document.querySelectorAll('.code-part code')) {
  const text = code.textContent, out = document.createDocumentFragment();
  let at = 0;
  for (const match of text.matchAll(TOKENS[code.dataset.lang])) {
    const [kind] = Object.entries(match.groups).find(([, value]) => value !== undefined);
    const span = document.createElement('span');
    span.className = kind;
    span.textContent = match[0];
    out.append(text.slice(at, match.index), span);
    at = match.index + match[0].length;
  }
  out.append(text.slice(at));
  code.replaceChildren(out);
}

const links = [...document.querySelectorAll('.code-files a')];
const parts = [...document.querySelectorAll('.code-part')];
function openFile(id) {
  if (!parts.some(part => part.id === id)) return;
  for (const part of parts) part.hidden = part.id !== id;
  for (const link of links) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
if (parts.length) {
  openFile(parts[0].id);
  openFile(location.hash.slice(1));
  addEventListener('hashchange', () => openFile(location.hash.slice(1)));
  for (const link of links) link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    // The address keeps the open file, also when the language changes.
    history.replaceState(null, '', link.hash);
    dispatchEvent(new Event('hashchange'));
    const top = document.getElementById(link.hash.slice(1)).getBoundingClientRect().top;
    if (innerWidth <= 850 || top < 0) document.querySelector(link.hash).scrollIntoView();
  });
}

// The tree below is invented: it has no game data and no game art.
const treeCanvas = document.getElementById('tree-canvas');
if (treeCanvas) {
  const pen = treeCanvas.getContext('2d'), readout = document.getElementById('tree-readout');
  const nodes = [], edges = [];
  const add = (x, y, size) => nodes.push({ x, y, size }) - 1;
  const heart = add(0, 0, 90);
  let inner = [heart];
  for (let ring = 1; ring <= 9; ring++) {
    const hubs = [], count = ring * 6;
    for (let i = 0; i < count; i++) {
      const turn = i / count * Math.PI * 2 + ring * .21, far = ring * 900;
      const x = Math.cos(turn) * far, y = Math.sin(turn) * far, hub = add(x, y, 62);
      const petals = 5 + (i * 7 + ring * 3) % 4;
      let last = hub;
      for (let p = 0; p < petals; p++) {
        const angle = turn + p / petals * Math.PI * 2;
        const next = add(x + Math.cos(angle) * 230, y + Math.sin(angle) * 230, 30);
        edges.push([last, next]);
        last = next;
      }
      const gap = other => Math.hypot(nodes[other].x - x, nodes[other].y - y);
      edges.push([hub, inner.reduce((a, b) => gap(b) < gap(a) ? b : a)]);
      if (i % 3) edges.push([hub, hubs[i - 1]]);
      hubs.push(hub);
    }
    inner = hubs;
  }
  const CELL = 768, cells = new Map(), reach = 9300;
  nodes.forEach((node, i) => {
    const key = Math.floor(node.x / CELL) + ':' + Math.floor(node.y / CELL);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(i);
  });
  let level = 0, panX = 0, panY = 0, width = 0, height = 0, queued = false, hovered = -1, drag = null;
  const camera = () => {
    const unit = Math.min(width, height) / (reach * 2) * 1.2 ** level;
    return { unit, x: width / 2 + panX, y: height / 2 + panY };
  };
  const visible = (view, margin) => {
    const found = [], cell = value => Math.floor(value / CELL);
    const right = cell((width - view.x) / view.unit + margin), bottom = cell((height - view.y) / view.unit + margin);
    for (let x = cell(-view.x / view.unit - margin); x <= right; x++)
      for (let y = cell(-view.y / view.unit - margin); y <= bottom; y++) found.push(...cells.get(x + ':' + y) ?? []);
    return found;
  };
  function draw() {
    queued = false;
    const view = camera(), ratio = Math.min(2, devicePixelRatio || 1);
    const shown = visible(view, 90), known = new Set(shown);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.fillStyle = '#10110e';
    pen.fillRect(0, 0, width, height);
    pen.setTransform(ratio * view.unit, 0, 0, ratio * view.unit, ratio * view.x, ratio * view.y);
    pen.lineWidth = Math.max(12, .8 / view.unit);
    pen.strokeStyle = '#776443';
    pen.beginPath();
    for (const [a, b] of edges) if (known.has(a) || known.has(b)) {
      pen.moveTo(nodes[a].x, nodes[a].y);
      pen.lineTo(nodes[b].x, nodes[b].y);
    }
    pen.stroke();
    for (const i of shown) {
      const { x, y, size } = nodes[i];
      pen.beginPath();
      pen.arc(x, y, Math.max(size, 1.3 / view.unit), 0, Math.PI * 2);
      pen.fillStyle = i === hovered ? '#70e1d0' : size > 50 ? '#d4b37b' : '#2b2a22';
      pen.fill();
      pen.stroke();
    }
    const number = value => value.toLocaleString(document.documentElement.lang);
    readout.textContent = readout.dataset.text.replace('{a}', number(shown.length)).replace('{b}', number(nodes.length));
  }
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  const clamp = () => {
    const most = 1.2 ** level * 2 / 3;
    panX = Math.max(-width * most, Math.min(width * most, panX));
    panY = Math.max(-height * most, Math.min(height * most, panY));
  };
  // The point under the pointer stays where it is.
  function zoom(delta, x = width / 2, y = height / 2) {
    const next = Math.max(0, Math.min(16, level + delta));
    if (next === level) return;
    const before = camera(), worldX = (x - before.x) / before.unit, worldY = (y - before.y) / before.unit;
    level = next;
    const { unit } = camera();
    panX = x - worldX * unit - width / 2;
    panY = y - worldY * unit - height / 2;
    clamp();
    schedule();
  }
  const place = event => {
    const box = treeCanvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  treeCanvas.addEventListener('wheel', event => {
    // Before a click the wheel keeps scrolling the page.
    if (document.activeElement !== treeCanvas) return;
    event.preventDefault();
    zoom(event.deltaY < 0 ? 1 : -1, ...place(event));
  }, { passive: false });
  treeCanvas.addEventListener('pointerdown', event => {
    if (event.button) return;
    drag = [event.clientX, event.clientY];
    treeCanvas.setPointerCapture(event.pointerId);
  });
  treeCanvas.addEventListener('pointermove', event => {
    if (drag) {
      panX += event.clientX - drag[0];
      panY += event.clientY - drag[1];
      drag = [event.clientX, event.clientY];
      clamp();
      schedule();
      return;
    }
    const view = camera(), [x, y] = place(event);
    let best = -1, near = 14;
    for (const i of visible(view, 90)) {
      const gap = Math.hypot(nodes[i].x * view.unit + view.x - x, nodes[i].y * view.unit + view.y - y) - nodes[i].size * view.unit;
      if (gap < near) { near = gap; best = i; }
    }
    if (best !== hovered) { hovered = best; schedule(); }
  });
  const release = () => { drag = null; };
  treeCanvas.addEventListener('pointerup', release);
  treeCanvas.addEventListener('pointercancel', release);
  treeCanvas.addEventListener('pointerleave', () => { if (hovered >= 0) { hovered = -1; schedule(); } });
  treeCanvas.addEventListener('keydown', event => {
    const move = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[event.key];
    if (move) { panX += move[0]; panY += move[1]; clamp(); schedule(); }
    else if (event.key === '+') zoom(1);
    else if (event.key === '-') zoom(-1);
    else return;
    event.preventDefault();
  });
  document.getElementById('tree-in').addEventListener('click', () => zoom(2));
  document.getElementById('tree-out').addEventListener('click', () => zoom(-2));
  document.getElementById('tree-fit').addEventListener('click', () => { level = panX = panY = 0; schedule(); });
  new ResizeObserver(() => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    width = treeCanvas.clientWidth;
    height = treeCanvas.clientHeight;
    treeCanvas.width = Math.round(width * ratio);
    treeCanvas.height = Math.round(height * ratio);
    clamp();
    draw();
  }).observe(treeCanvas);
}
