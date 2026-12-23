(() => {
  const TOTAL = 1e6;
  const $ = (id) => document.getElementById(id);
  const canvas = $('track');
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LANES = [['batched', 'Batched', 150], ['guid', 'GUID', 280], ['single', 'Per character', 30]];
  let racers = [], sparks = [], running = false;

  function spark(x, y, hue, n, speed) {
    if (calm) return;
    while (n-- && sparks.length < 900) {
      const a = Math.random() * 7, v = Math.random() * speed;
      sparks.push({ x, y, hue, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 });
    }
  }

  function draw() {
    ctx.fillStyle = '#0b0820';
    ctx.fillRect(0, 0, 900, 330);
    racers.forEach((r, i) => {
      const y = 60 + i * 105, x = 20 + 800 * (r.done / TOTAL);
      const glow = ctx.createLinearGradient(20, 0, x, 0);
      glow.addColorStop(0, 'transparent');
      glow.addColorStop(1, `hsl(${r.hue} 100% 60%)`);
      ctx.fillStyle = glow;
      ctx.fillRect(20, y - 6, x - 20, 12);
      if (running && r.done < TOTAL) spark(x, y, r.hue, 6, 4);
      ctx.font = '30px system-ui';
      ctx.fillText('🚀', x, y + 10);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px ui-monospace, monospace';
      const rate = r.ms ? Math.round(r.done / r.ms) : 0;
      ctx.fillText(`${r.name}  ${r.done.toLocaleString()}  ${(r.ms / 1000).toFixed(2)} s  ${rate}k/s ${r.place ? '#' + r.place : ''}`, 20, y - 24);
    });
    sparks = sparks.filter((p) => (p.life -= 0.025) > 0);
    for (const p of sparks) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.04;
      ctx.fillStyle = `hsl(${p.hue} 100% 65% / ${p.life})`;
      ctx.fillRect(p.x, p.y, 3, 3);
    }
  }

  // Each frame, every unfinished mode gets the same time slice. Only generation is timed.
  function frame(rules, places) {
    if (!running) return;
    for (const r of racers) {
      if (r.done >= TOTAL) continue;
      const start = performance.now();
      let now = start;
      do {
        const n = Math.min(200, TOTAL - r.done);
        for (let i = 0; i < n; i++) GiftCard.generate(rules, r.mode);
        r.done += n;
        now = performance.now();
      } while (now - start < 12 && r.done < TOTAL);
      r.ms += now - start;
      if (r.done >= TOTAL) {
        r.place = ++places.count;
        spark(820, 60 + racers.indexOf(r) * 105, r.hue, 200, 7);
      }
    }
    draw();
    if (racers.some((r) => r.done < TOTAL)) requestAnimationFrame(() => frame(rules, places));
    else finish();
  }

  function finish() {
    running = false;
    $('race').textContent = 'Race again';
    const sorted = [...racers].sort((a, b) => a.ms - b.ms);
    $('results').textContent = sorted.map((r) =>
      `${r.name}: ${(r.ms / 1000).toFixed(2)} s (${(r.ms / sorted[0].ms).toFixed(1)}×)`).join(' · ');
    (function fade() { if (!running && sparks.length) { draw(); requestAnimationFrame(fade); } })();
  }

  $('race').onclick = () => {
    if (running) { running = false; $('race').textContent = 'Race again'; return; }
    racers = LANES.map(([mode, name, hue]) => ({ mode, name, hue, done: 0, ms: 0, place: 0 }));
    sparks = [];
    running = true;
    $('race').textContent = 'Stop';
    $('results').textContent = '';
    const rules = window.currentRules() || GiftCard.RULESET;
    requestAnimationFrame(() => frame(rules, { count: 0 }));
  };
})();
