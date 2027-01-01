// Marks the part of a stage that is being read, and shows what belongs to it in the panel.

const narrow = matchMedia('(width < 760px)');

const stages = [...document.querySelectorAll('.stage')].map((stage) => ({
  stage,
  panel: stage.querySelector('.panel'),
  parts: [...stage.querySelectorAll('.part')],
  views: [...stage.querySelectorAll('.view')],
  current: 0,
}));
for (const s of stages) s.first = s.views.map((_, i) => s.parts.find((part) => Number(part.dataset.view) === i));

function update() {
  for (const s of stages) {
    const box = s.stage.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) continue;
    const top = narrow.matches ? s.panel.getBoundingClientRect().bottom : 0;
    const line = top + 0.4 * (innerHeight - top);
    // Equations join the panel as the text that introduces them comes into view
    s.views.forEach((view, i) => view.toggleAttribute('data-ahead', i > 0 && s.first[i].getBoundingClientRect().top > 0.85 * innerHeight));
    const next = Math.max(0, s.parts.findLastIndex((part) => part.getBoundingClientRect().top <= line));
    if (next === s.current) continue;
    s.current = next;
    const part = s.parts[next];
    s.parts.forEach((p) => p.toggleAttribute('data-active', p === part));
    s.views.forEach((v, i) => v.toggleAttribute('data-active', i === Number(part.dataset.view)));
    s.stage.dispatchEvent(new CustomEvent('part', { detail: part.dataset }));
  }
}

/** A panel that would not fit in the window shows one view at a time. */
function measure() {
  for (const { stage, panel, parts } of stages) {
    panel.classList.remove('single');
    panel.classList.toggle('single', panel.offsetHeight > innerHeight - 40);
    if (!stage.matches('.has-live')) continue;
    // Room under the last part, so that the figure has not left when that part is read
    parts.at(-1).style.minHeight = narrow.matches ? '' : `${Math.max(0, panel.offsetHeight - 0.3 * innerHeight)}px`;
  }
  update();
}

let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    update();
  });
}, { passive: true });
addEventListener('resize', measure);
document.fonts.ready.then(measure);
measure();
