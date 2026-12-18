const layers = document.querySelectorAll('.fc-architecture [data-layer]');
const descriptions = document.querySelectorAll('#fc-detail [data-detail]');
for (const layer of layers) {
    layer.addEventListener('click', () => {
        for (const item of layers) item.setAttribute('aria-pressed', String(item === layer));
        for (const description of descriptions) description.hidden = description.dataset.detail !== layer.dataset.layer;
    });
}
