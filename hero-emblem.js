/* Tilts the layered emblem: follows the mouse or finger, sways gently when idle. */
(() => {
  const stage = document.querySelector('.emblem3d-stage');
  const hero = stage && stage.closest('.hero');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('lite')) return;

  let x = -12, y = 5, targetX = x, targetY = y, pointing = false, visible = true, frame = 0, last = '';

  const tick = time => {
    const locked = stage.hasAttribute('data-locked');
    if (locked) {
      targetX = targetY = 0; // face the viewer and hold still during the scroll sequence
    } else if (!pointing) {
      targetX = Math.sin(time / 2200) * 13;
      targetY = 4 + Math.cos(time / 2900) * 4;
    }
    const ease = locked ? .16 : .07;
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    const next = `rotateX(${y.toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)`;
    if (next !== last) stage.style.transform = last = next; // skip writes once it is still
    frame = visible ? requestAnimationFrame(tick) : 0;
  };

  hero.addEventListener('pointermove', e => {
    if (stage.hasAttribute('data-locked')) { pointing = false; return; }
    const box = stage.parentElement.getBoundingClientRect();
    const clamp = v => Math.max(-1, Math.min(1, v));
    pointing = true;
    targetX = clamp((e.clientX - box.left - box.width / 2) / box.width) * 22;
    targetY = clamp((e.clientY - box.top - box.height / 2) / box.height) * -16;
  });
  ['pointerleave', 'pointercancel', 'pointerup'].forEach(type =>
    hero.addEventListener(type, () => { pointing = false; }));

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(tick);
  }).observe(hero);
})();