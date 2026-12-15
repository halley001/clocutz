/* "Clip" — a friendly clipper mascot that gives a short guided tour.
 * Used on clocutz.org and shop.clocutz.org. Clip is an original character,
 * not a likeness of any real person.
 * Remove by deleting the <script src=".../guide.js"> line from a page. */
(function () {
  const STORE_KEY = "clocutz-guide-v1";
  const isShop = location.hostname.startsWith("shop.") || /\/shop\//.test(location.pathname) || !!document.getElementById("catalogue");

  // Each step: target (CSS selector or null), text. Targets that don't exist are skipped.
  const TOURS = {
    main: [
      { target: null, text: "Hey, I'm Clip! Want a quick tour of the Clocutz site? It takes about 20 seconds." },
      { target: ".hero", text: "This is Clocutz Magic Touch in Buea, home of barber Ola Clovis." },
      { target: "#book", text: "Book your next cut here: pick a day and time, and your booking goes straight to the shop on WhatsApp." },
      { target: "#shop", text: "Find the shop here, with directions and a phone number." },
      { target: "#event", text: "In November, Ola Clovis took on a 120-hour hairdressing marathon record attempt. Here are the details." },
      { target: ".nav a[href*='shop.clocutz.org']", text: "Barber supplies are coming soon. Tap Shop to have a look." },
      { target: "#contact", text: "Partnership or sponsorship ideas? Reach the Clocutz team here. That's the tour!" },
    ],
    shop: [
      { target: null, text: "Hey, I'm Clip! This store isn't open yet. Want a quick look around?" },
      { target: ".hero", text: "This is a preview of the barbershop essentials it could stock." },
      { target: ".toolbar", text: "Search for something, or filter by category." },
      { target: "#catalogue .card", text: "These are the items it plans to stock. Nothing can be ordered yet." },
      { target: ".nav-links a", text: "Need a haircut today? Tap Haircuts to get back to the main site. That's the tour!" },
    ],
  };

  const store = {
    get() { try { return localStorage.getItem(STORE_KEY); } catch { return null; } },
    set(v) { try { localStorage.setItem(STORE_KEY, v); } catch {} },
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = `
    .clip-guide { position: fixed; left: 16px; bottom: 16px; z-index: 70; display: flex; align-items: flex-end; gap: 10px; font-family: Inter, system-ui, sans-serif; }
    .clip-btn {
      width: 76px; height: 76px; border-radius: 50%; border: 0; padding: 0; cursor: pointer; flex: none;
      background: radial-gradient(circle at 40% 35%, #2a0b0f, #0b0b0d 70%); box-shadow: 0 12px 34px rgba(0,0,0,.55), 0 0 0 1px #2a2a31;
      display: grid; place-items: center; transition: transform .2s;
    }
    .clip-btn:hover { transform: translateY(-3px) scale(1.04); }
    .clip-btn:focus-visible, .clip-bubble button:focus-visible { outline: 2px solid #ff3b47; outline-offset: 3px; }
    .clip-btn svg { width: 76px; height: 76px; overflow: visible; }
    .clip-btn svg g { transform-box: fill-box; }

    /* Motion: dial ring turns, body bobs, eyes blink, blade buzzes, power light pulses. */
    .clip-guide.anim .clip-ring { transform-origin: center; animation: clip-spin 14s linear infinite; }
    .clip-guide.anim .clip-body { transform-origin: 50% 100%; animation: clip-bob 2.8s ease-in-out infinite; }
    .clip-guide.anim .clip-eyes { transform-origin: center; animation: clip-blink 4.2s infinite; }
    .clip-guide.anim .clip-teeth { animation: clip-buzz 6s infinite; }
    .clip-guide.anim .clip-power { animation: clip-glow 2s ease-in-out infinite; }
    .clip-mouth-talk { display: none; }
    .clip-guide.talking .clip-mouth-smile { display: none; }
    .clip-guide.talking .clip-mouth-talk { display: inline; transform-origin: center; animation: clip-talk .22s ease-in-out infinite alternate; }
    .clip-arm { transform-origin: 0% 100%; }
    .clip-guide.waving .clip-arm { animation: clip-wave .5s ease-in-out 4 alternate; }
    .clip-guide.waving .clip-body { animation-play-state: paused; }

    @keyframes clip-spin { to { transform: rotate(360deg); } }
    @keyframes clip-bob { 0%, 100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-3px) rotate(3deg); } }
    @keyframes clip-blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
    @keyframes clip-buzz { 0%, 84%, 100% { transform: translateX(0); } 86%, 90%, 94% { transform: translateX(-1px); } 88%, 92%, 96% { transform: translateX(1px); } }
    @keyframes clip-glow { 50% { opacity: .45; } }
    @keyframes clip-talk { from { transform: scaleY(.35); } to { transform: scaleY(1); } }
    @keyframes clip-wave { from { transform: rotate(-10deg); } to { transform: rotate(-55deg); } }

    .clip-bubble {
      position: relative; max-width: min(300px, calc(100vw - 112px)); margin-bottom: 14px;
      background: #f4f4f5; color: #0b0b0d; border-radius: 16px 16px 16px 4px; padding: 14px 14px 12px;
      box-shadow: 0 14px 40px rgba(0,0,0,.55); font-size: 14px; line-height: 1.45;
      animation: clip-pop .25s ease-out;
    }
    @keyframes clip-pop { from { opacity: 0; transform: translateY(6px) scale(.96); } }
    .clip-bubble[hidden] { display: none; }
    .clip-bubble p { margin: 0 0 12px; }
    .clip-bubble .clip-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .clip-bubble .clip-step { font-size: 12px; color: #71717a; font-variant-numeric: tabular-nums; }
    .clip-bubble .clip-actions { display: flex; gap: 6px; }
    .clip-bubble button { border: 0; border-radius: 10px; padding: 8px 12px; font: 600 13px Inter, system-ui, sans-serif; cursor: pointer; }
    .clip-bubble .clip-primary { background: #e11d2a; color: #fff; }
    .clip-bubble .clip-primary:hover { background: #c81622; }
    .clip-bubble .clip-ghost { background: transparent; color: #3f3f46; }
    .clip-bubble .clip-ghost:hover { background: #e4e4e7; }
    .clip-close { position: absolute; top: 4px; right: 4px; width: 28px; height: 28px; padding: 0 !important; background: transparent !important; color: #71717a; font-size: 18px !important; line-height: 1; }

    .clip-spot { outline: 3px solid #f5c542 !important; outline-offset: 6px; border-radius: 14px; transition: outline-color .3s; }

    @media (max-width: 560px) {
      .clip-guide { left: 10px; bottom: 10px; }
      .clip-btn, .clip-btn svg { width: 64px; height: 64px; }
      .clip-bubble { max-width: calc(100vw - 96px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .clip-guide * { animation: none !important; }
    }
  `;

  // Clip: the silver clipper from the Clocutz flyer, inside the red "120 hours" dial ring.
  const CLIP_SVG = `
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id="clip-metal" x1="0" x2="1">
          <stop offset="0" stop-color="#8b8b94"/><stop offset=".3" stop-color="#f4f4f5"/>
          <stop offset=".55" stop-color="#c4c4cc"/><stop offset="1" stop-color="#6b6b74"/>
        </linearGradient>
        <linearGradient id="clip-grip" x1="0" x2="1">
          <stop offset="0" stop-color="#0b0b0d"/><stop offset=".4" stop-color="#3f3f46"/><stop offset="1" stop-color="#0b0b0d"/>
        </linearGradient>
      </defs>
      <!-- dial ring with ticks, like the flyer's 120-hour badge -->
      <g class="clip-ring">
        <circle cx="40" cy="40" r="36" fill="none" stroke="#e11d2a" stroke-width="2.5" stroke-dasharray="2 5.54"/>
        <path d="M14 58 A31 31 0 0 1 40 9" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>
      </g>
      <g class="clip-body">
        <!-- waving arm -->
        <g class="clip-arm"><path d="M55 46 q8 -3 10 -12" stroke="#c4c4cc" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="65" cy="33" r="3.2" fill="#f4f4f5"/></g>
        <path d="M17 50 q-5 4 -3 11" stroke="#c4c4cc" stroke-width="4" fill="none" stroke-linecap="round"/>
        <!-- blade -->
        <g class="clip-teeth"><path d="M28 14v-5M31.5 14v-5M35 14v-5M38.5 14v-5M42 14v-5M45.5 14v-5M49 14v-5M52 14v-5" stroke="#e4e4e7" stroke-width="2" stroke-linecap="round"/></g>
        <rect x="25" y="12" width="30" height="7" rx="2" fill="#18181b"/>
        <!-- silver body with black grip -->
        <rect x="23" y="17" width="34" height="54" rx="13" fill="url(#clip-metal)"/>
        <path d="M23 50 h34 v8 a13 13 0 0 1 -13 13 h-8 a13 13 0 0 1 -13 -13z" fill="url(#clip-grip)"/>
        <rect x="27" y="19" width="4" height="28" rx="2" fill="#fff" opacity=".55"/>
        <!-- face -->
        <g class="clip-eyes">
          <ellipse cx="34" cy="31" rx="4.2" ry="4.8" fill="#fff"/><ellipse cx="46" cy="31" rx="4.2" ry="4.8" fill="#fff"/>
          <circle cx="35" cy="32" r="2.4" fill="#0b0b0d"/><circle cx="47" cy="32" r="2.4" fill="#0b0b0d"/>
          <circle cx="35.8" cy="31" r=".8" fill="#fff"/><circle cx="47.8" cy="31" r=".8" fill="#fff"/>
        </g>
        <circle cx="29" cy="39" r="2.2" fill="#ff6b74" opacity=".7"/><circle cx="51" cy="39" r="2.2" fill="#ff6b74" opacity=".7"/>
        <path class="clip-mouth-smile" d="M35 40 q5 4.5 10 0" stroke="#0b0b0d" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <ellipse class="clip-mouth-talk" cx="40" cy="42" rx="3.4" ry="2.8" fill="#5c0a10"/>
        <!-- power button -->
        <circle cx="40" cy="61" r="4" fill="#0b0b0d" stroke="#52525b"/>
        <circle class="clip-power" cx="40" cy="61" r="2" fill="#ff3b47"/>
      </g>
    </svg>`;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.className = "clip-guide" + (reduceMotion ? "" : " anim");
  root.innerHTML = `
    <button type="button" class="clip-btn" aria-label="Open the guided tour with Clip" aria-expanded="false">${CLIP_SVG}</button>
    <div class="clip-bubble" role="dialog" aria-label="Clip's tour" aria-live="polite" hidden>
      <button type="button" class="clip-close" aria-label="Close the tour">×</button>
      <p class="clip-text"></p>
      <div class="clip-row">
        <span class="clip-step"></span>
        <div class="clip-actions">
          <button type="button" class="clip-ghost clip-back">Back</button>
          <button type="button" class="clip-primary clip-next">Next</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(root);

  const btn = root.querySelector(".clip-btn");
  const bubble = root.querySelector(".clip-bubble");
  const text = root.querySelector(".clip-text");
  const stepEl = root.querySelector(".clip-step");
  const back = root.querySelector(".clip-back");
  const next = root.querySelector(".clip-next");
  const close = root.querySelector(".clip-close");

  const steps = (isShop ? TOURS.shop : TOURS.main).filter((s) => !s.target || document.querySelector(s.target));
  let i = 0;
  let spot = null;

  // Clip moves its mouth while a line is "spoken", and waves hello.
  let talkTimer, waveTimer;
  function talk(line) {
    if (reduceMotion) return;
    root.classList.add("talking");
    clearTimeout(talkTimer);
    talkTimer = setTimeout(() => root.classList.remove("talking"), Math.min(3200, 300 + line.length * 28));
  }
  function wave() {
    if (reduceMotion) return;
    root.classList.remove("waving");
    void root.offsetWidth;
    root.classList.add("waving");
    clearTimeout(waveTimer);
    waveTimer = setTimeout(() => root.classList.remove("waving"), 2100);
  }

  function clearSpot() {
    if (spot) spot.classList.remove("clip-spot");
    spot = null;
  }

  function render() {
    const s = steps[i];
    text.textContent = s.text;
    talk(s.text);
    const first = i === 0;
    const last = i === steps.length - 1;
    stepEl.textContent = first ? "" : `${i} of ${steps.length - 1}`;
    back.hidden = first;
    back.textContent = "Back";
    next.textContent = first ? "Show me" : last ? "Done" : "Next";
    if (first) {
      back.hidden = false;
      back.textContent = "No thanks";
    }
    clearSpot();
    if (s.target) {
      spot = document.querySelector(s.target);
      spot.classList.add("clip-spot");
      spot.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }
  }

  function open(fromStart) {
    if (fromStart) { i = 0; wave(); }
    bubble.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    render();
    next.focus({ preventScroll: true });
  }

  function hide() {
    bubble.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    clearSpot();
    clearTimeout(talkTimer);
    root.classList.remove("talking");
    store.set("seen");
  }

  btn.addEventListener("click", () => (bubble.hidden ? open(true) : hide()));
  close.addEventListener("click", hide);
  next.addEventListener("click", () => {
    if (i < steps.length - 1) { i++; render(); }
    else { hide(); window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); }
  });
  back.addEventListener("click", () => {
    if (i === 0) return hide();
    i--; render();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !bubble.hidden) { hide(); btn.focus(); }
  });

  // First visit: Clip says hello after a moment. Returning visitors just see the button.
  // Returning visitors get a little wave every so often, to show Clip is there to help.
  if (!reduceMotion) setInterval(() => { if (bubble.hidden && !document.hidden) wave(); }, 25000);
  if (!store.get()) setTimeout(() => { if (bubble.hidden) open(true); }, 1500);
})();
