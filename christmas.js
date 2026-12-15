/* Christmas decorations for clocutz.org and shop.clocutz.org.
 * Shows only between SEASON.from and SEASON.to, so it switches itself off after the holidays.
 * To remove it early, delete the <script src=".../christmas.js"> line from each page. */
(function () {
  const SEASON = { from: [11, 25], to: [1, 6] }; // [month, day]: Nov 25 – Jan 6

  const now = new Date();
  const md = (now.getMonth() + 1) * 100 + now.getDate();
  const from = SEASON.from[0] * 100 + SEASON.from[1];
  const to = SEASON.to[0] * 100 + SEASON.to[1];
  if (!(md >= from || md <= to)) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = `
    .xmas-lights {
      position: fixed; top: 0; left: 0; right: 0; height: 22px; z-index: 60;
      pointer-events: none; overflow: hidden;
    }
    .xmas-lights svg { display: block; width: 100%; height: 100%; }
    .xmas-lights .bulb { animation: xmas-twinkle 2.4s ease-in-out infinite; }
    .xmas-lights .bulb:nth-child(3n) { animation-delay: .8s; }
    .xmas-lights .bulb:nth-child(3n+1) { animation-delay: 1.6s; }
    @keyframes xmas-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }

    .xmas-snow { position: fixed; inset: 0; z-index: 55; pointer-events: none; }

    /* Make room under the lights so they don't sit on top of the menu. */
    .nav { border-top: 18px solid transparent; }
    .toolbar { top: 78px !important; } /* shop page: its search bar sticks just below the nav */

    .xmas-greeting {
      display: inline-flex; align-items: center; gap: 8px;
      margin: 0 0 14px 10px; padding: 6px 12px; border-radius: 999px;
      background: rgba(22, 101, 52, .22); border: 1px solid rgba(74, 222, 128, .45);
      color: #dcfce7; font-size: 12px; font-weight: 600; letter-spacing: 1.2px; text-transform: uppercase;
    }
    .xmas-greeting svg { width: 14px; height: 14px; }

    .xmas-hat { position: relative; }
    .xmas-hat::before {
      content: ""; position: absolute; left: -7px; top: -9px; width: 20px; height: 16px;
      transform: rotate(-22deg); pointer-events: none;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 32'%3E%3Cpath d='M4 26 C10 10 22 2 34 8 L28 14 C24 12 18 16 16 26 Z' fill='%23e11d2a'/%3E%3Crect x='2' y='23' width='18' height='7' rx='3.5' fill='%23fff'/%3E%3Ccircle cx='34' cy='9' r='4.5' fill='%23fff'/%3E%3C/svg%3E") no-repeat center / contain;
    }

    @media (prefers-reduced-motion: reduce) {
      .xmas-lights .bulb { animation: none; }
    }
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  /* String of lights along the top edge */
  const COLORS = ["#e11d2a", "#f5c542", "#22c55e", "#3b82f6", "#f4f4f5"];
  const lights = document.createElement("div");
  lights.className = "xmas-lights";
  lights.setAttribute("aria-hidden", "true");
  function drawLights() {
    const w = window.innerWidth;
    const gap = 46;
    const n = Math.ceil(w / gap) + 1;
    let wire = "M0 4";
    let bulbs = "";
    for (let i = 0; i < n; i++) {
      const x = i * gap;
      wire += ` Q${x + gap / 2} 14 ${x + gap} 4`;
      const bx = x + gap / 2;
      const c = COLORS[i % COLORS.length];
      bulbs += `<g class="bulb"><rect x="${bx - 2}" y="7" width="4" height="3" rx="1" fill="#3f3f46"/>` +
        `<ellipse cx="${bx}" cy="14" rx="3.5" ry="5" fill="${c}"/>` +
        `<ellipse cx="${bx}" cy="14" rx="7" ry="8.5" fill="${c}" opacity=".18"/></g>`;
    }
    lights.innerHTML = `<svg viewBox="0 0 ${w} 22" preserveAspectRatio="none"><path d="${wire}" fill="none" stroke="#3f3f46" stroke-width="1.5"/>${bulbs}</svg>`;
  }
  drawLights();
  window.addEventListener("resize", drawLights);
  document.body.appendChild(lights);

  /* Festive greeting next to the hero badge (main site) or the coming-soon pill (shop) */
  const anchor = document.querySelector(".live-pill") || document.querySelector(".hero .eyebrow");
  if (anchor) {
    const g = document.createElement("span");
    g.className = "xmas-greeting";
    g.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/></svg>Merry Christmas`;
    anchor.insertAdjacentElement("afterend", g);
  }

  /* Santa hat on the logo */
  const brand = document.querySelector(".brand");
  if (brand) brand.classList.add("xmas-hat");

  /* Gentle snowfall (skipped for people who prefer less motion) */
  if (reduceMotion) return;
  const canvas = document.createElement("canvas");
  canvas.className = "xmas-snow";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let W, H, flakes;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(70, W / 14));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 0.8 + Math.random() * 2.2, s: 0.3 + Math.random() * 0.8,
      d: Math.random() * Math.PI * 2, o: 0.35 + Math.random() * 0.45,
    }));
  }
  resize();
  window.addEventListener("resize", resize);
  let last = performance.now();
  function frame(t) {
    const dt = Math.min((t - last) / 16.7, 3); last = t;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.d += 0.01 * dt;
      f.y += f.s * dt;
      f.x += Math.sin(f.d) * 0.4 * dt;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.o})`;
      ctx.fill();
    }
    if (!document.hidden) requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { last = performance.now(); requestAnimationFrame(frame); }
  });
  requestAnimationFrame(frame);
})();
