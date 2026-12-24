// Day 4 (Rockstar Games account) effects.
// 1. Hero ID card: tilts towards the cursor with a moving light glare; flips between
//    "Social Club" (before Nov 2023) and "Rockstar Games account" (after).
// 2. Notifications that slide in like a game overlay.
// 3. Network map: one account in the middle; each game you add brings its players in
//    and links them to everyone already there. An illustration, not real data.
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hover = matchMedia("(hover: hover)").matches;

  /* ---------- 1. ID card ---------- */
  function card() {
    const wrap = document.getElementById("idcard"); if (!wrap) return;
    const inner = wrap.querySelector(".id-inner");
    const toggle = document.querySelectorAll("[data-era]");
    let flipped = false, rx = 0, ry = 0, auto = true;
    function set(era) {
      flipped = era === "now";
      wrap.classList.toggle("flipped", flipped);
      toggle.forEach(b => b.setAttribute("aria-pressed", b.dataset.era === era));
    }
    toggle.forEach(b => b.addEventListener("click", () => { auto = false; set(b.dataset.era); }));
    function apply() { inner.style.transform = `rotateX(${rx}deg) rotateY(${ry + (flipped ? 180 : 0)}deg)`; }
    if (hover && !reduce) {
      wrap.addEventListener("pointermove", e => {
        const r = wrap.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        ry = (x - 0.5) * 18; rx = (0.5 - y) * 14;
        wrap.style.setProperty("--gx", (x * 100) + "%"); wrap.style.setProperty("--gy", (y * 100) + "%");
        apply();
      });
      wrap.addEventListener("pointerleave", () => { rx = ry = 0; apply(); });
    }
    const mo = new MutationObserver(apply); mo.observe(wrap, { attributes: true, attributeFilter: ["class"] });
    set("then");
    if (!reduce) setInterval(() => { if (auto) set(flipped ? "then" : "now"); }, 4200);
  }

  /* ---------- 2. Notifications ---------- */
  function toasts() {
    const box = document.getElementById("toasts"); if (!box || reduce) return;
    const items = [...box.querySelectorAll(".toast")]; let i = 0;
    function next() {
      items.forEach(t => t.classList.remove("show"));
      items[i % items.length].classList.add("show");
      i++;
    }
    next(); setInterval(next, 3000);
  }

  /* ---------- 3. Network map ---------- */
  function network() {
    const cv = document.getElementById("net"); if (!cv) return;
    const ctx = cv.getContext("2d"), btns = [...document.querySelectorAll("[data-game]")];
    const countEl = document.getElementById("net-links"), noteEl = document.getElementById("net-note");
    const games = btns.map((b, k) => ({ name: b.dataset.game, year: b.dataset.year, note: b.dataset.note, n: +b.dataset.players, on: false, k }));
    let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), nodes = [], t0 = performance.now();
    function size() {
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); layout();
    }
    // colours come from the page (soft.css), so the map follows light and dark
    const col = {}; let fadeUntil = 0;
    function colours() {
      const c = getComputedStyle(document.documentElement);
      for (const k of ["bg", "face", "lo", "hi", "ink", "ink-2", "label", "accent", "off"]) col[k] = c.getPropertyValue("--s-" + k).trim();
    }
    colours();
    new MutationObserver(() => { colours(); fadeUntil = performance.now() + 800; }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    function hubPos(k) {
      const a = -Math.PI / 2 + k / games.length * Math.PI * 2, R = Math.min(W, H) * 0.34;
      return { x: W / 2 + Math.cos(a) * Math.max(R, Math.min(W * 0.36, 400)), y: H / 2 + Math.sin(a) * H * 0.34 };
    }
    // a raised disc: light from the top left, shade at the bottom right
    function disc(x, y, r, fill, d) {
      ctx.fillStyle = fill;
      for (const [c, s] of [[col.lo, 1], [col.hi, -1]]) {
        ctx.shadowColor = c; ctx.shadowBlur = d * 2.2 * dpr; ctx.shadowOffsetX = ctx.shadowOffsetY = d * s * dpr;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
      ctx.shadowColor = "transparent"; ctx.shadowBlur = ctx.shadowOffsetX = ctx.shadowOffsetY = 0;
    }
    function dot(x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    function layout() {
      nodes.forEach(place);
    }
    // players stand round their game, but not where its name is written, and never past the edge
    function place(n) {
      const h = hubPos(n.g), reach = Math.min(W, H) * 0.17;
      n.hx = h.x; n.hy = h.y; n.d = 30 + n.r * reach;
      n.a = (h.y > H / 2 ? 1 : -1) * Math.PI / 2 + 1.1 + n.q * (Math.PI * 2 - 2.2);
      n.sx = Math.min(1, (Math.min(h.x, W - h.x) - 14) / (30 + reach));
      if (Math.abs(Math.cos(n.a) * n.d * n.sx) < 64 && Math.sin(n.a) * n.d * (h.y > H / 2 ? 1 : -1) > 8) n.a = -n.a;
    }
    function rand(seed) { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }
    function addGame(g) {
      if (g.on) return; g.on = true;
      for (let j = 0; j < g.n; j++) {
        const n = { g: g.k, q: (j * 0.618 + g.k * 0.37) % 1, r: rand(g.k * 77 + j), born: performance.now() + j * 25 };
        place(n); nodes.push(n);
      }
      btns[g.k].setAttribute("aria-pressed", "true");
      if (noteEl) noteEl.textContent = g.year + " · " + g.note;
      const live = games.filter(x => x.on).length, players = nodes.length;
      if (countEl) countEl.textContent = live + (live === 1 ? " game" : " games") + " · one login";
    }
    btns.forEach(b => b.addEventListener("click", () => {
      const g = games[+b.dataset.k];
      for (const x of games) { if (x.k <= g.k) addGame(x); }
    }));
    document.getElementById("net-reset")?.addEventListener("click", () => {
      nodes = []; games.forEach(g => g.on = false); btns.forEach(b => b.setAttribute("aria-pressed", "false"));
      if (countEl) countEl.textContent = "0 games"; if (noteEl) noteEl.textContent = noteEl.dataset.start;
    });
    let ring = 0; // how much of the ring round the account is filled: one sixth for each game
    function draw(now) {
      const t = (now - t0) / 1000;
      if (now < fadeUntil) colours();
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2;
      // links: player to account (faint)
      ctx.lineWidth = 1; ctx.strokeStyle = col["ink-2"];
      for (const n of nodes) {
        const p = Math.min(1, Math.max(0, (now - n.born) / 500)); if (p <= 0) continue;
        const wob = reduce ? 0 : Math.sin(t * 0.8 + n.a * 3) * 3;
        n.x = n.hx + Math.cos(n.a) * (n.d + wob) * n.sx; n.y = n.hy + Math.sin(n.a) * (n.d + wob);
        ctx.globalAlpha = 0.14 * p;
        ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(cx, cy); ctx.stroke();
      }
      // cross-game friendships: each player links to one player of an earlier game
      ctx.strokeStyle = col.accent; ctx.globalAlpha = 0.42;
      for (let i = 0; i < nodes.length; i += 3) {
        const a = nodes[i], b = nodes[(i * 7 + 11) % nodes.length];
        if (!a.x || !b.x || a.g === b.g) continue;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(cx, cy, b.x, b.y); ctx.stroke();
      }
      for (const n of nodes) {
        const p = Math.min(1, Math.max(0, (now - n.born) / 500)); if (p <= 0 || !n.x) continue;
        ctx.globalAlpha = 0.85 * p; dot(n.x, n.y, 3 * p, col["ink-2"]);
      }
      ctx.globalAlpha = 1;
      // the games: raised knobs, an orange dot once added
      ctx.textAlign = "center"; ctx.font = "600 15px 'DM Sans', Arial, sans-serif"; ctx.lineJoin = "round";
      for (const g of games) {
        const h = hubPos(g.k);
        disc(h.x, h.y, 13, col.face, 3);
        dot(h.x, h.y, g.on ? 5 : 3.5, g.on ? col.accent : col.off);
        const half = ctx.measureText(g.name).width / 2 + 12, x = Math.min(W - half, Math.max(half, h.x)), y = h.y + (h.y > cy ? 34 : -23);
        ctx.strokeStyle = col.bg; ctx.lineWidth = 6; ctx.strokeText(g.name, x, y);
        ctx.fillStyle = g.on ? col.ink : col.label; ctx.fillText(g.name, x, y);
      }
      // the account: a raised disc in a ring that fills as games are added
      const pulse = reduce ? 0 : (Math.sin(t * 2) + 1) * 1.5, part = games.filter(g => g.on).length / games.length;
      ring += reduce ? part - ring : (part - ring) * 0.08;
      dot(cx, cy, 48, col.bg);
      disc(cx, cy, 34, col.bg, 5);
      if (ring > 0.004) {
        ctx.strokeStyle = col.accent; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(cx, cy, 43 + pulse, -Math.PI / 2, -Math.PI / 2 + ring * Math.PI * 2); ctx.stroke(); ctx.lineCap = "butt";
      }
      ctx.fillStyle = col.ink; ctx.font = "700 20px 'DM Sans', Arial, sans-serif"; ctx.textBaseline = "middle";
      ctx.fillText("ID", cx, cy + 1); ctx.textBaseline = "alphabetic";
      requestAnimationFrame(draw);
    }
    size(); addEventListener("resize", size); requestAnimationFrame(draw);
    // start with the first game added once the map scrolls into view
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { addGame(games[0]); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(cv);
  }

  /* ---------- reveal on scroll ---------- */
  function reveal() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.2 });
    document.querySelectorAll(".rise").forEach(el => io.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => { card(); toasts(); network(); reveal(); });
})();
