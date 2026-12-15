/* Daily bookings for Clocutz Magic Touch, sent to WhatsApp.
 * There's no server: the booking request goes to the shop's WhatsApp as a ready-made
 * message, and the shop replies to confirm. */

/* ===== Shop settings: CONFIRM THESE WITH CLOVIS before going live ===== */
const BOOKING = {
  // WhatsApp number that receives bookings (country code, no +).
  // The shop's number (+237 670 710 309), confirmed by h@rts on 2026-12-15.
  whatsapp: "237670710309",
  timeZone: "Africa/Douala", // Cameroon time (WAT, UTC+1)
  slotMinutes: 30,
  daysAhead: 14, // how far ahead people can book
  leadMinutes: 30, // earliest booking: this many minutes from now
  // Opening hours per weekday (0 = Sunday … 6 = Saturday), 24h clock, or null when closed.
  // PLACEHOLDER: Google only says the shop opens at 9 am.
  hours: {
    0: null,
    1: [9, 20],
    2: [9, 20],
    3: [9, 20],
    4: [9, 20],
    5: [9, 20],
    6: [9, 20],
  },
  // PLACEHOLDER services: replace with what the shop offers. No prices shown.
  services: ["Haircut", "Haircut + beard", "Beard trim / line-up", "Clean shave", "Kids cut", "Hair dye"],
};
/* ====================================================================== */

(function () {
  const $ = (id) => document.getElementById(id);
  if (!$("bookingForm")) return;

  const MIN = 60e3;
  const HOUR = 60 * MIN;
  const tz = BOOKING.timeZone;

  // Cameroon is UTC+1 all year (no daylight saving), so WAT wall-clock time = UTC + 1h.
  const watToUtc = (y, m, d, h, min) => Date.UTC(y, m, d, h - 1, min);
  const watParts = (t) => {
    const d = new Date(t + HOUR);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), dow: d.getUTCDay(), h: d.getUTCHours() };
  };

  const fmtTime = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false });
  const fmtLong = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "long", day: "numeric", month: "long" });
  const fmtDow = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short" });
  const fmtMon = new Intl.DateTimeFormat("en-GB", { timeZone: tz, month: "short" });

  const now = () => Date.now();
  const isOpen = (t) => t >= now() + BOOKING.leadMinutes * MIN;
  const slotLabel = (t) => `${fmtTime.format(t)} – ${fmtTime.format(t + BOOKING.slotMinutes * MIN)}`;

  // Build the list of days (today + daysAhead), each with its slots.
  function buildDays() {
    const today = watParts(now());
    const out = [];
    for (let i = 0; i <= BOOKING.daysAhead; i++) {
      const base = watToUtc(today.y, today.m, today.d + i, 12, 0); // noon, safe for date math
      const p = watParts(base);
      const hrs = BOOKING.hours[p.dow];
      const slots = [];
      if (hrs) {
        const start = watToUtc(p.y, p.m, p.d, hrs[0], 0);
        const end = watToUtc(p.y, p.m, p.d, hrs[1], 0);
        for (let t = start; t + BOOKING.slotMinutes * MIN <= end; t += BOOKING.slotMinutes * MIN) slots.push(t);
      }
      out.push({ key: `${p.y}-${p.m}-${p.d}`, noon: base, closed: !hrs, slots, isToday: i === 0, isTomorrow: i === 1 });
    }
    return out;
  }

  let days = buildDays();
  const state = { day: null, slot: null };

  function renderDays() {
    const wrap = $("days");
    wrap.innerHTML = "";
    for (const d of days) {
      const open = d.slots.filter(isOpen).length;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip day";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(state.day === d.key));
      b.disabled = open === 0;
      const tag = d.closed ? "Closed" : open === 0 ? "Full day passed" : d.isToday ? "Today" : d.isTomorrow ? "Tomorrow" : `${open} times`;
      b.setAttribute("aria-label", `${fmtLong.format(d.noon)}, ${d.closed ? "closed" : open + " times available"}`);
      b.innerHTML = `<small>${fmtDow.format(d.noon)}</small><b>${watParts(d.noon).d}</b><small>${fmtMon.format(d.noon)}</small><span class="tag">${tag}</span>`;
      b.addEventListener("click", () => selectDay(d.key));
      wrap.appendChild(b);
    }
  }

  function selectDay(key) {
    state.day = key;
    state.slot = null;
    renderDays();
    renderSlots();
    updateSummary();
  }

  function renderSlots() {
    const wrap = $("slots");
    wrap.innerHTML = "";
    const d = days.find((x) => x.key === state.day);
    if (!d) {
      $("slotHint").textContent = "Choose a day first.";
      return;
    }
    const groups = [
      ["Morning", (h) => h < 12],
      ["Afternoon", (h) => h >= 12 && h < 17],
      ["Evening", (h) => h >= 17],
    ];
    for (const [label, test] of groups) {
      const list = d.slots.filter((t) => test(watParts(t).h));
      if (!list.length) continue;
      const g = document.createElement("div");
      g.className = "slot-group";
      g.innerHTML = `<p class="slot-label">${label}</p>`;
      const grid = document.createElement("div");
      grid.className = "slots-grid";
      for (const t of list) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip slot";
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", String(state.slot === t));
        b.disabled = !isOpen(t);
        b.textContent = fmtTime.format(t);
        b.addEventListener("click", () => {
          state.slot = t;
          renderSlots();
          updateSummary();
        });
        grid.appendChild(b);
      }
      g.appendChild(grid);
      wrap.appendChild(g);
    }
    $("slotHint").textContent = `Cameroon time (WAT). Each slot is ${BOOKING.slotMinutes} minutes.`;
  }

  function renderServices() {
    const sel = $("service");
    sel.innerHTML = BOOKING.services.map((s) => `<option>${s.replace(/</g, "&lt;")}</option>`).join("");
  }

  function updateSummary() {
    const btn = $("submitBtn");
    if (state.slot == null) {
      $("summaryText").textContent = state.day ? "Now pick a time." : "Pick a day and a time.";
      btn.disabled = true;
      return;
    }
    $("summaryText").textContent = `${fmtLong.format(state.slot)} · ${slotLabel(state.slot)}`;
    btn.disabled = false;
  }

  function message(r) {
    return [
      `Hello Clocutz Magic Touch! I'd like to book an appointment.`,
      ``,
      `Service: ${r.service}`,
      `Day: ${fmtLong.format(r.slot)}`,
      `Time: ${slotLabel(r.slot)} (WAT)`,
      `Name: ${r.name}`,
      `Phone: ${r.phone}`,
      r.note ? `Note: ${r.note}` : null,
      ``,
      `Please confirm if this time works. Thank you!`,
    ].filter((l) => l !== null).join("\n");
  }

  $("bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("name").value.trim();
    const phone = $("phone").value.trim();
    const note = $("note").value.trim();
    const service = $("service").value;
    const err = $("formError");
    const phoneOk = phone.replace(/\D/g, "").length >= 9;
    $("name").setAttribute("aria-invalid", String(!name));
    $("phone").setAttribute("aria-invalid", String(!phoneOk));

    if (state.slot == null) return (err.textContent = "Please pick a time.");
    if (!isOpen(state.slot)) {
      err.textContent = "That time has just passed. Please pick another.";
      days = buildDays();
      renderDays();
      renderSlots();
      return;
    }
    if (!name) return (err.textContent = "Please enter your name."), $("name").focus();
    if (!phoneOk) return (err.textContent = "Please enter a valid phone number."), $("phone").focus();
    err.textContent = "";

    window.open(`https://wa.me/${BOOKING.whatsapp}?text=${encodeURIComponent(message({ name, phone, note, service, slot: state.slot }))}`, "_blank", "noopener");
    $("sentNote").hidden = false;
  });

  // Tell the page when the booking bar is pinned to the bottom of the screen.
  const bar = document.querySelector(".summary");
  const checkStuck = () => {
    const r = bar.getBoundingClientRect();
    const f = $("bookingForm").getBoundingClientRect();
    const stuck = f.top < innerHeight && f.bottom > innerHeight - 20 && r.bottom > innerHeight - 40;
    document.body.classList.toggle("summary-stuck", stuck);
  };
  addEventListener("scroll", checkStuck, { passive: true });
  addEventListener("resize", checkStuck);
  checkStuck();

  renderServices();
  const first = days.find((d) => d.slots.some(isOpen));
  if (first) selectDay(first.key);
  else { renderDays(); renderSlots(); }

  // Every minute, grey out times that have passed (and roll over at midnight).
  setInterval(() => {
    days = buildDays();
    if (state.slot != null && !isOpen(state.slot)) state.slot = null;
    if (!days.some((d) => d.key === state.day)) state.day = null;
    renderDays();
    renderSlots();
    updateSummary();
  }, 60e3);
})();
