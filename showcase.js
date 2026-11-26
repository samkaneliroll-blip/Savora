/* SAVORA · Platos estrella. Usa `recipes`, `byId`, `openRecipe` y `recipeMeta` de script.js (cargar después). */
(() => {
  'use strict';
  const picks = [
    ['ceviche', '#1f8a8a', 'Ceviche'], ['lomo-saltado', '#c8502a', 'Lomo'], ['papa-a-la-huancaina', '#e0a826', 'Huancaína'],
    ['aji-de-gallina', '#d98a1c', 'Ají'], ['picarones', '#b5651d', 'Picarones'], ['mazamorra-morada', '#7a2f6b', 'Morada']
  ].map(([id, color, word]) => ({ r: byId.get(id), color, word })).filter((p) => p.r);
  const n = picks.length;
  const sec = $('estrella'), ring = $('estrella-anillo'), dots = $('est-dots');
  if (!sec || n < 2) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  sec.style.setProperty('--n', n);
  let pos = 0, target = 0, shown = -1, raf = 0, dragged = false;

  const cards = picks.map((p, i) => {
    const card = el('button', 'dish'); card.type = 'button'; card.setAttribute('aria-label', p.r.name);
    const inner = el('div', 'dish-in');
    if (p.r.photo) {
      const img = el('img'); img.alt = ''; img.loading = i < 3 ? 'eager' : 'lazy'; img.src = p.r.photo.src;
      img.addEventListener('error', () => img.remove()); inner.append(img);
    }
    inner.append(el('span', '', p.r.name)); card.append(inner); ring.append(card);
    card.addEventListener('click', () => { if (dragged) return; i === shown ? openRecipe(p.r, card) : goTo(i); });
    const dot = el('button', 'est-dot'); dot.type = 'button'; dot.setAttribute('aria-label', `Ir a ${p.r.name}`);
    dot.addEventListener('click', () => goTo(i)); dots.append(dot);
    return card;
  });

  function setActive(i) {
    shown = i; const p = picks[i];
    sec.style.setProperty('--accent', p.color);
    cards.forEach((c, k) => { c.classList.toggle('is-active', k === i); c.setAttribute('aria-current', String(k === i)); });
    [...dots.children].forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    $('est-nombre').textContent = p.r.name; $('est-desc').textContent = p.r.description;
    $('est-meta').replaceChildren(...recipeMeta(p.r)); $('estrella-palabra').textContent = p.word;
    for (const node of [$('estrella-palabra'), $('est-text')]) { node.classList.remove('swap'); void node.offsetWidth; node.classList.add('swap'); }
    $('est-live').textContent = `${p.r.name}. Plato ${i + 1} de ${n}.`;
  }
  function frame() {
    pos += (target - pos) * (reduce.matches ? 1 : .12);
    if (Math.abs(target - pos) < .002) pos = target;
    const w = cards[0].offsetWidth;
    cards.forEach((c, i) => {
      const d = i - pos, a = Math.abs(d);
      c.style.transform = `translate3d(${d * w * .7}px,0,${-Math.min(a, 3) * 170}px) rotateY(${Math.max(-60, Math.min(60, -d * 32))}deg) scale(${1 - Math.min(a, 2) * .08})`;
      c.style.opacity = Math.max(0, 1 - a * .3); c.style.zIndex = 100 - Math.round(a * 10);
      c.style.pointerEvents = a > 2.4 ? 'none' : '';
    });
    const idx = Math.round(pos); if (idx !== shown) setActive(idx);
    raf = pos === target ? 0 : requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const clamp = (i) => Math.max(0, Math.min(n - 1, i));

  function goTo(i) {
    i = clamp(i);
    if (sec.classList.contains('is-scroll')) {
      const span = sec.offsetHeight - innerHeight;
      scrollTo({ top: scrollY + sec.getBoundingClientRect().top + (i / (n - 1)) * span, behavior: reduce.matches ? 'auto' : 'smooth' });
    } else { target = i; kick(); }
  }
  function onScroll() {
    if (!sec.classList.contains('is-scroll')) return;
    const span = sec.offsetHeight - innerHeight;
    target = clamp(Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / span)) * (n - 1)); kick();
  }
  const sync = () => { sec.classList.remove('is-scroll'); kick(); };

  $('est-prev').addEventListener('click', () => goTo(shown - 1));
  $('est-next').addEventListener('click', () => goTo(shown + 1));
  $('est-abrir').addEventListener('click', (e) => openRecipe(picks[shown].r, e.currentTarget));
  ring.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(shown + 1); cards[clamp(shown + 1)].focus(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(shown - 1); cards[clamp(shown - 1)].focus(); }
  });
  let startX = 0;
  ring.addEventListener('pointerdown', (e) => { startX = e.clientX; dragged = false; });
  ring.addEventListener('pointerup', (e) => {
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 45) { dragged = true; goTo(shown + (dx < 0 ? 1 : -1)); setTimeout(() => { dragged = false; }, 50); }
  });
  sec.addEventListener('pointermove', (e) => {
    if (reduce.matches) return;
    const b = sec.getBoundingClientRect();
    sec.style.setProperty('--tx', ((e.clientX - b.left) / b.width - .5) * 2);
    sec.style.setProperty('--ty', ((e.clientY - b.top) / b.height - .5) * 2);
  }, { passive: true });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { onScroll(); kick(); }, { passive: true });
  reduce.addEventListener('change', sync);
  sync(); frame();
})();
