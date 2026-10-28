(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Nav background on scroll
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();

  // NY market clock
  const clock = document.getElementById("clock");
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  });
  const tick = () => { clock.textContent = `NYC ${fmt.format(new Date())}`; };
  tick();
  setInterval(tick, 1000);

  // Reveal sections on scroll
  const targets = document.querySelectorAll(".section h2, .section .prose, .step, .principles > div, .form");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    targets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = el.classList.contains("step") ? `${(i % 4) * 80}ms` : "0ms";
      io.observe(el);
    });
  }

  // Hero canvas: random-walk paths drifting across a faint grid
  const canvas = document.querySelector(".hero__canvas");
  const ctx = canvas.getContext("2d");
  let w, h, dpr, paths;
  const N_PATHS = 14;
  const STEP = 4;

  const newPath = (i) => {
    const pts = [];
    let y = h * (0.2 + Math.random() * 0.6);
    const vol = 1.2 + Math.random() * 2.4;
    const drift = (Math.random() - 0.45) * 0.15;
    for (let x = 0; x <= w + STEP; x += STEP) {
      pts.push(y);
      y += drift + (Math.random() - 0.5) * vol * 2;
      y = Math.max(h * 0.05, Math.min(h * 0.95, y));
    }
    return { pts, vol, drift, alpha: i === 0 ? 0.9 : 0.08 + Math.random() * 0.18, hi: i === 0 };
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paths = Array.from({ length: N_PATHS }, (_, i) => newPath(i));
  };

  const drawGrid = () => {
    ctx.strokeStyle = "rgba(139,149,165,0.06)";
    ctx.lineWidth = 1;
    const gap = 64;
    ctx.beginPath();
    for (let x = 0; x < w; x += gap) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
    for (let y = 0; y < h; y += gap) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
    ctx.stroke();
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    drawGrid();
    for (const p of paths) {
      ctx.beginPath();
      p.pts.forEach((y, j) => (j ? ctx.lineTo(j * STEP, y) : ctx.moveTo(0, y)));
      ctx.strokeStyle = p.hi ? `rgba(94,234,212,${p.alpha})` : `rgba(180,195,215,${p.alpha})`;
      ctx.lineWidth = p.hi ? 1.6 : 1;
      ctx.stroke();
      if (p.hi) {
        const lastY = p.pts[p.pts.length - 1];
        ctx.fillStyle = "rgba(94,234,212,0.9)";
        ctx.beginPath(); ctx.arc(w - 2, lastY, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
  };

  const advance = () => {
    for (const p of paths) {
      p.pts.shift();
      let y = p.pts[p.pts.length - 1] + p.drift + (Math.random() - 0.5) * p.vol * 2;
      p.pts.push(Math.max(h * 0.05, Math.min(h * 0.95, y)));
    }
  };

  let last = 0;
  const loop = (t) => {
    if (t - last > 50) { advance(); draw(); last = t; }
    requestAnimationFrame(loop);
  };

  resize();
  draw();
  if (!reduceMotion) requestAnimationFrame(loop);
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { resize(); draw(); }, 150); });

  // Contact form: POST to data-endpoint when configured
  const form = document.querySelector(".form");
  const status = form.querySelector(".form__status");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const endpoint = form.dataset.endpoint;
    if (!endpoint) { status.textContent = "The contact form is not live yet."; return; }
    status.textContent = "Sending…";
    try {
      const res = await fetch(endpoint, {
        method: "POST", body: new FormData(form), headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(res.statusText);
      form.reset();
      status.textContent = "Thanks. We'll be in touch.";
    } catch {
      status.textContent = "Something went wrong. Please try again later.";
    }
  });
})();
