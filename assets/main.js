// Hero background: a small neural-network-style graph of drifting nodes.
// Pulses travel along edges, like signals moving through a network.
(() => {
  const canvas = document.getElementById("network");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LINK_DISTANCE = 150;
  let nodes = [];
  let pulses = [];
  let width = 0;
  let height = 0;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.round(Math.min(90, (width * height) / 14000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3
    }));
    pulses = [];
  }

  function neighbours() {
    const pairs = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < LINK_DISTANCE) pairs.push([nodes[i], nodes[j], dist]);
      }
    }
    return pairs;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const pairs = neighbours();

    for (const [a, b, dist] of pairs) {
      ctx.strokeStyle = `rgba(124, 92, 255, ${0.25 * (1 - dist / LINK_DISTANCE)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    for (const n of nodes) {
      ctx.fillStyle = "rgba(200, 210, 255, 0.7)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of pulses) {
      const x = p.a.x + (p.b.x - p.a.x) * p.t;
      const y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.fillStyle = "rgba(34, 211, 238, 0.95)";
      ctx.shadowColor = "rgba(34, 211, 238, 0.9)";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    return pairs;
  }

  function step() {
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
    }

    const pairs = draw();

    if (pairs.length && pulses.length < 14 && Math.random() < 0.08) {
      const [a, b] = pairs[Math.floor(Math.random() * pairs.length)];
      pulses.push({ a, b, t: 0 });
    }
    for (const p of pulses) p.t += 0.02;
    pulses = pulses.filter((p) => p.t < 1);

    requestAnimationFrame(step);
  }

  resize();
  window.addEventListener("resize", resize);

  if (reduceMotion) {
    draw();
  } else {
    requestAnimationFrame(step);
  }
})();

document.getElementById("year").textContent = new Date().getFullYear();
