/* Liquid distortion on the record-attempt flyer.
 * Moving the mouse (or a finger) over the flyer makes it ripple like water.
 * The ripple fades back to a sharp image when the pointer stops.
 * It uses an SVG turbulence + displacement filter, with no libraries.
 * It's off for people who prefer reduced motion. */
(function () {
  const img = document.querySelector(".event-art img");
  if (!img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.innerHTML = `
    <filter id="liquid" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="7" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
    </filter>`;
  document.body.appendChild(svg);

  const turb = svg.querySelector("feTurbulence");
  const disp = svg.querySelector("feDisplacementMap");

  const MAX = 22; // strongest ripple, in pixels
  let strength = 0; // current ripple
  let target = 0; // where the ripple is heading
  let phase = 0; // drives the flowing motion
  let lastX = null, lastY = null;
  let running = false;

  function frame() {
    strength += (target - strength) * 0.12;
    target *= 0.94; // let go slowly once the pointer stops
    phase += 0.02 + strength / 900;

    const fx = 0.012 + Math.sin(phase) * 0.004;
    const fy = 0.03 + Math.cos(phase * 0.8) * 0.008;
    turb.setAttribute("baseFrequency", `${fx.toFixed(4)} ${fy.toFixed(4)}`);
    disp.setAttribute("scale", strength.toFixed(2));

    if (strength < 0.2 && target < 0.2) {
      // Settled: drop the filter so the flyer is crisp and costs nothing.
      img.style.filter = "";
      disp.setAttribute("scale", "0");
      strength = target = 0;
      running = false;
      return;
    }
    requestAnimationFrame(frame);
  }

  function stir(amount) {
    target = Math.min(MAX, target + amount);
    img.style.filter = "url(#liquid)";
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }

  img.addEventListener("pointermove", (e) => {
    if (lastX !== null) {
      const speed = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      stir(Math.min(6, speed * 0.25));
    }
    lastX = e.clientX;
    lastY = e.clientY;
  });
  img.addEventListener("pointerleave", () => { lastX = lastY = null; });
  img.addEventListener("pointerdown", () => stir(14)); // a tap makes a splash

  // A gentle ripple when the flyer first scrolls into view, so people notice it.
  new IntersectionObserver((entries, io) => {
    if (entries[0].isIntersecting) {
      setTimeout(() => stir(16), 600);
      io.disconnect();
    }
  }, { threshold: 0.4 }).observe(img);
})();
