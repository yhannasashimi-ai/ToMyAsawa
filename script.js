/* ============================================================
   Infinity · Our Little Universe
   ✦ Edit the CONFIG below to make it yours ✦
   ============================================================ */

const CONFIG = {
  partnerName: "My Minamahal",              // shown in the hero title & footer
  yourName: "Leana",                      // shown in the letter signature
  startDate: "2026-11-02T00:00:00",    // the day you two got together
  countStartDay: true,                 // true = the first day counts as day 1 (Nov 2 -> Dec 20 shows 49)
  wishes: [
    "May we always find each other in every universe ✦",
    "More adventures, more laughter, more us ♡",
    "Under the same stars, forever ✧",
    "To a lifetime of little moments with you ∞",
    "Wherever you are is home ♡",
  ],
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Fill in names ---------- */
$$('[data-fill="partner"]').forEach((el) => (el.textContent = CONFIG.partnerName));
$$('[data-fill="you"]').forEach((el) => (el.textContent = CONFIG.yourName));
document.title = `∞ ${CONFIG.partnerName} · Our Little Universe`;
$("#year").textContent = new Date().getFullYear();

/* ---------- Starfield ---------- */
(() => {
  const canvas = $("#stars");
  const ctx = canvas.getContext("2d");
  let w, h, dpr, stars = [], shooters = [];
  let mx = 0, my = 0, scrollY = 0;

  const rand = (a, b) => a + Math.random() * (b - a);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
    const count = Math.min(Math.floor((innerWidth * innerHeight) / 5500), 260);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: rand(0.15, 1),
      r: rand(0.4, 1.6) * dpr,
      p: Math.random() * Math.PI * 2,
      s: rand(0.5, 1.8),
      c: ["#ffffff", "#bfe6ff", "#e9d5ff", "#ffd6ec"][Math.floor(Math.random() * 4)],
    }));
  }

  function spawnShooter() {
    shooters.push({
      x: rand(0.1, 0.9) * w,
      y: rand(0, 0.4) * h,
      vx: rand(7, 11) * dpr,
      vy: rand(3, 5) * dpr,
      life: 1,
    });
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);

    for (const s of stars) {
      const px = (s.x + mx * s.z * 30 * dpr + w) % w;
      const py = (s.y - scrollY * s.z * 0.25 * dpr + h * 10) % h;
      const tw = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(t / 1000 * s.s + s.p);
      ctx.globalAlpha = tw * (0.4 + s.z * 0.6);
      ctx.fillStyle = s.c;
      ctx.beginPath();
      ctx.arc(px, py, s.r * s.z + 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i];
      sh.x += sh.vx; sh.y += sh.vy; sh.life -= 0.014;
      if (sh.life <= 0) { shooters.splice(i, 1); continue; }
      const g = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 14, sh.y - sh.vy * 14);
      g.addColorStop(0, `rgba(255,255,255,${sh.life})`);
      g.addColorStop(1, "rgba(196,181,253,0)");
      ctx.globalAlpha = 1;
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.8 * dpr;
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x - sh.vx * 14, sh.y - sh.vy * 14);
      ctx.stroke();
    }

    if (!reduceMotion) requestAnimationFrame(frame);
  }

  addEventListener("resize", resize);
  addEventListener("scroll", () => (scrollY = window.scrollY), { passive: true });
  addEventListener("pointermove", (e) => {
    mx = (e.clientX / innerWidth - 0.5) * -1;
    my = (e.clientY / innerHeight - 0.5) * -1;
  }, { passive: true });

  resize();
  requestAnimationFrame(frame);

  if (!reduceMotion) {
    (function loop() {
      spawnShooter();
      setTimeout(loop, rand(4000, 9000));
    })();
  }
})();

/* ---------- Scroll progress + nav state ---------- */
(() => {
  const bar = $("#progressBar");
  const nav = $("#nav");
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
    nav.classList.toggle("is-scrolled", scrollY > 30);
  };
  addEventListener("scroll", update, { passive: true });
  update();
})();

/* ---------- Mobile menu ---------- */
(() => {
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const close = () => { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); };
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") close(); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav")) close(); });
})();

/* ---------- Active nav link ---------- */
(() => {
  const links = $$(".nav__links a");
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        links.forEach((l) => l.classList.remove("is-active"));
        map.get(en.target.id)?.classList.add("is-active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => io.observe(s));
})();

/* ---------- Reveal on scroll ---------- */
(() => {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });

  $$(".reveal").forEach((el, i) => {
    if (el.closest(".hero")) el.style.setProperty("--d", `${i * 0.15}s`);
    io.observe(el);
  });

  // Letter paragraphs fade in one by one while reading
  const pio = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); pio.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  $$("#letterBody p").forEach((p) => pio.observe(p));
})();

/* ---------- Time together counter ---------- */
(() => {
  const start = new Date(CONFIG.startDate).getTime();
  const els = { d: $("#cDays"), h: $("#cHours"), m: $("#cMins"), s: $("#cSecs") };
  function tick() {
    let diff = Math.max(0, Date.now() - start) / 1000;
    const d = Math.floor(diff / 86400); diff -= d * 86400;
    const h = Math.floor(diff / 3600); diff -= h * 3600;
    const m = Math.floor(diff / 60);
    const s = Math.floor(diff - m * 60);
    els.d.textContent = (d + (CONFIG.countStartDay ? 1 : 0)).toLocaleString();
    els.h.textContent = String(h).padStart(2, "0");
    els.m.textContent = String(m).padStart(2, "0");
    els.s.textContent = String(s).padStart(2, "0");
  }
  tick();
  setInterval(tick, 1000);
})();

/* ---------- Gallery: missing-photo fallback + lightbox ---------- */
(() => {
  const cards = $$("#gallery .card");
  const lb = $("#lightbox"), img = $("#lbImg"), cap = $("#lbCap");
  let index = 0;

  cards.forEach((card) => {
    const im = $("img", card);
    const fail = () => card.classList.add("missing");
    im.addEventListener("error", fail);
    if (im.complete && im.naturalWidth === 0) fail();
  });

  const usable = () => cards.filter((c) => !c.classList.contains("missing"));

  function show(i) {
    const list = usable();
    if (!list.length) return;
    index = (i + list.length) % list.length;
    const card = list[index];
    img.src = $("img", card).currentSrc || $("img", card).src;
    img.alt = $("img", card).alt;
    cap.textContent = card.dataset.caption || "";
  }

  function open(card) {
    if (card.classList.contains("missing")) return;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    show(usable().indexOf(card));
    $("#lbClose").focus();
  }
  function close() { lb.hidden = true; document.body.style.overflow = ""; }

  cards.forEach((c) => {
    c.tabIndex = 0;
    c.addEventListener("click", () => open(c));
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(c); } });
  });

  $("#lbClose").addEventListener("click", close);
  $("#lbPrev").addEventListener("click", () => show(index - 1));
  $("#lbNext").addEventListener("click", () => show(index + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });

  // swipe on touch screens
  let sx = 0;
  lb.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  });
})();

/* ---------- Cursor sparkles (mouse only) ---------- */
(() => {
  if (reduceMotion) return;
  let last = 0;
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const now = performance.now();
    if (now - last < 45) return;
    last = now;
    const s = document.createElement("span");
    s.className = "sparkle";
    s.style.left = e.clientX + "px";
    s.style.top = e.clientY + "px";
    document.body.appendChild(s);
    s.addEventListener("animationend", () => s.remove());
  }, { passive: true });
})();

/* ---------- Burst of stars & hearts ---------- */
function burst(x, y, n = 18) {
  if (reduceMotion) return;
  const glyphs = ["✦", "♡", "✧", "∞", "★"];
  for (let i = 0; i < n; i++) {
    const el = document.createElement("span");
    el.className = "burst";
    el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 130;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.color = ["#7dd3fc", "#c4b5fd", "#f9a8d4", "#fff"][i % 4];
    el.style.setProperty("--x", Math.cos(angle) * dist + "px");
    el.style.setProperty("--y", Math.sin(angle) * dist + "px");
    el.style.setProperty("--r", (Math.random() * 360 - 180) + "deg");
    document.body.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }
}

$("#infinity").addEventListener("click", (e) => burst(e.clientX, e.clientY));

/* ---------- Make a wish ---------- */
(() => {
  const btn = $("#wishBtn"), out = $("#wishText");
  let last = -1;
  btn.addEventListener("click", (e) => {
    let i;
    do { i = Math.floor(Math.random() * CONFIG.wishes.length); } while (i === last && CONFIG.wishes.length > 1);
    last = i;
    out.textContent = CONFIG.wishes[i];
    const r = btn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 26);
  });
})();