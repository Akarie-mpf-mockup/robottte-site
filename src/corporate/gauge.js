(()=>{
  const gauge = document.querySelector('#why [data-gauge="trail"]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!gauge || motion.matches || !('IntersectionObserver' in window)) return;
  const hand = gauge.querySelector('[data-hand]');
  const solid = gauge.querySelector('[data-left]');
  const dashed = gauge.querySelector('[data-right]');
  const end = Number(gauge.dataset.position);
  function point(fraction) {
    const angle = Math.PI * (fraction - 1);
    return [(150 + 94 * Math.cos(angle)).toFixed(2), (126 + 94 * Math.sin(angle)).toFixed(2)].join(' ');
  }
  function trace(path, start, stop) {
    path.setAttribute('visibility', stop > start ? 'visible' : 'hidden');
    if (stop > start) path.setAttribute('d', 'M' + point(start) + ' A94 94 0 0 1 ' + point(stop));
  }
  function draw(fraction) {
    gauge.dataset.position = fraction.toFixed(3);
    hand.setAttribute('transform', 'rotate(' + (180 * fraction - 90) + ' 150 126)');
    trace(solid, 0, Math.min(.5, fraction));
    trace(dashed, .5, fraction);
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    const start = performance.now();
    function frame(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 2100));
      const after = Math.max(0, (t - .60) / .40);
      draw(motion.matches ? end : t < .60 ? .5 * t / .60 : .5 + (end - .5) * (1 - (1 - after) ** 2));
      if (!motion.matches && t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }, {threshold:.45});
  draw(0);
  observer.observe(gauge);
})();
