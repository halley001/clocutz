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
      width: 64px; height: 64px; border-radius: 50%; border: 2px solid #e11d2a; padding: 0; cursor: pointer;
      background: radial-gradient(circle at 35% 30%, #2a2a31, #141417); box-shadow: 0 10px 30px rgba(0,0,0,.5);
      display: grid; place-items: center; flex: none;
    }
    .clip-btn:focus-visible, .clip-bubble button:focus-visible { outline: 2px solid #ff3b47; outline-offset: 3px; }
    .clip-btn svg { width: 46px; height: 46px; }
    .clip-guide.bob .clip-btn svg { animation: clip-bob 2.6s ease-in-out infinite; }
    @keyframes clip-bob { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-3px) rotate(4deg); } }

    .clip-bubble {
      position: relative; max-width: min(300px, calc(100vw - 112px)); margin-bottom: 8px;
      background: #f4f4f5; color: #0b0b0d; border-radius: 16px 16px 16px 4px; padding: 14px 14px 12px;
      box-shadow: 0 14px 40px rgba(0,0,0,.55); font-size: 14px; line-height: 1.45;
    }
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
      .clip-guide { left: 12px; bottom: 12px; }
      .clip-btn { width: 56px; height: 56px; }
      .clip-btn svg { width: 40px; height: 40px; }
    }
    @media (prefers-reduced-motion: reduce) { .clip-guide.bob .clip-btn svg { animation: none; } }
  `;

  // Clip: a little hair clipper with a face.
  const CLIP_SVG = `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="18" y="6" width="28" height="9" rx="2" fill="#d4d4d8"/>
      <path d="M20 6v-3M24 6v-3M28 6v-3M32 6v-3M36 6v-3M40 6v-3M44 6v-3" stroke="#d4d4d8" stroke-width="2" stroke-linecap="round"/>
      <rect x="15" y="13" width="34" height="46" rx="12" fill="#e11d2a"/>
      <rect x="15" y="13" width="34" height="10" rx="5" fill="#b3121d"/>
      <circle cx="26" cy="33" r="5" fill="#fff"/><circle cx="38" cy="33" r="5" fill="#fff"/>
      <circle cx="27" cy="34" r="2.4" fill="#0b0b0d"/><circle cx="39" cy="34" r="2.4" fill="#0b0b0d"/>
      <circle cx="27.8" cy="33" r=".8" fill="#fff"/><circle cx="39.8" cy="33" r=".8" fill="#fff"/>
      <path d="M26 43c3 3 9 3 12 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="21" cy="41" r="2.4" fill="#ff6b74" opacity=".8"/><circle cx="43" cy="41" r="2.4" fill="#ff6b74" opacity=".8"/>
      <rect x="27" y="50" width="10" height="4" rx="2" fill="#f5c542"/>
    </svg>`;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.className = "clip-guide" + (reduceMotion ? "" : " bob");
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

  function clearSpot() {
    if (spot) spot.classList.remove("clip-spot");
    spot = null;
  }

  function render() {
    const s = steps[i];
    text.textContent = s.text;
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
    if (fromStart) i = 0;
    bubble.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    render();
    next.focus({ preventScroll: true });
  }

  function hide() {
    bubble.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    clearSpot();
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
  if (!store.get()) setTimeout(() => { if (bubble.hidden) open(true); }, 1500);
})();
