(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};
  var ca = (cfg.ca || "TBA").trim();
  var hasCa = /^0x[a-fA-F0-9]{40}$/.test(ca);

  // Contract address
  document.querySelectorAll("[data-ca]").forEach(function (el) { el.textContent = hasCa ? ca : "TBA"; });
  document.querySelectorAll(".ca-short").forEach(function (el) { el.textContent = hasCa ? ca.slice(0, 6) + "..." + ca.slice(-4) : "TBA"; });
  document.querySelectorAll("[data-ca-note]").forEach(function (el) {
    el.textContent = hasCa ? "Ethereum Mainnet (ERC-20)" : (el.classList.contains("token-ca-note") ? "CA: TBA. Launching on Ethereum." : "Launching on Ethereum");
  });

  var copyBtns = document.querySelectorAll("[data-copy]");
  copyBtns.forEach(function (btn) {
    if (!hasCa) { btn.disabled = true; btn.setAttribute("aria-disabled", "true"); return; }
    btn.disabled = false; btn.removeAttribute("aria-disabled");
    btn.addEventListener("click", function () {
      var label = btn.querySelector("[data-copy-label]");
      var done = function () { if (label) { var old = label.textContent; label.textContent = "Copied!"; setTimeout(function () { label.textContent = old; }, 1600); } };
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(ca).then(done, done); } else { done(); }
    });
  });

  // Trade links (only when a valid Ethereum CA is set)
  if (hasCa) {
    var links = {
      uniswap: "https://app.uniswap.org/swap?chain=ethereum&outputCurrency=" + ca,
      dexscreener: "https://dexscreener.com/ethereum/" + ca,
      etherscan: "https://etherscan.io/token/" + ca
    };
    document.querySelectorAll("[data-trade]").forEach(function (a) { a.href = links[a.getAttribute("data-trade")]; a.hidden = false; });
  }

  // Socials (hidden until URLs are set)
  var socials = { x: cfg.xUrl, telegram: cfg.telegramUrl };
  document.querySelectorAll("[data-social]").forEach(function (a) {
    var url = (socials[a.getAttribute("data-social")] || "").trim();
    if (url) { a.href = url; a.hidden = false; } else { a.hidden = true; }
  });

  // Mobile menu
  var menuBtn = document.getElementById("menuBtn");
  var menu = document.getElementById("mobileMenu");
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.hidden; menu.hidden = !open; menuBtn.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { menu.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); }); });
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add("in"); }); }

  // Cursor spotlight + tilt
  var spot = document.getElementById("spotlight");
  if (window.matchMedia("(pointer:fine)").matches) {
    window.addEventListener("pointermove", function (e) {
      document.body.classList.add("has-pointer");
      if (spot) { spot.style.left = e.clientX + "px"; spot.style.top = e.clientY + "px"; }
    }, { passive: true });
    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "rotateY(" + (x * 8).toFixed(2) + "deg) rotateX(" + (-y * 8).toFixed(2) + "deg)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  // Ember particles
  var canvas = document.getElementById("embers");
  var reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (canvas && !reduce) {
    var ctx = canvas.getContext("2d");
    var parts = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() { W = window.innerWidth; H = window.innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn() { return { x: Math.random() * W, y: H + Math.random() * H, r: 0.8 + Math.random() * 2.2, s: 0.2 + Math.random() * 0.6, a: 0.2 + Math.random() * 0.6, d: Math.random() * Math.PI * 2 }; }
    resize();
    var n = W < 700 ? 28 : 60;
    for (var i = 0; i < n; i++) { var p = spawn(); p.y = Math.random() * H; parts.push(p); }
    window.addEventListener("resize", resize);
    (function loop() {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.y -= p.s; p.d += 0.01; p.x += Math.sin(p.d) * 0.3;
        if (p.y < -10) { Object.assign(p, spawn()); }
        ctx.beginPath(); ctx.fillStyle = "rgba(255," + Math.floor(150 + p.a * 80) + ",70," + p.a + ")";
        ctx.shadowBlur = 10; ctx.shadowColor = "rgba(255,150,50,.8)";
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      requestAnimationFrame(loop);
    })();
  }

  // Glow Lab
  var stage = document.getElementById("labStage");
  if (stage) {
    var cat = document.getElementById("labCat"), charge = document.getElementById("labCharge"), reset = document.getElementById("labReset");
    var fill = document.getElementById("labFill"), meter = document.getElementById("labMeter"), status = document.getElementById("labStatus");
    var pctEl = document.getElementById("labPct"), tapsEl = document.getElementById("labTaps"), bestEl = document.getElementById("labBest"), burst = document.getElementById("labBurst");
    var level = 0, taps = 0, best = 0;
    var labels = [[0, "Loaf Mode"], [25, "Warm Glow"], [50, "Cheese Glow"], [75, "Tiger Glow"], [100, "Tiger Mode"]];
    function render() {
      var pct = Math.round(level);
      stage.style.setProperty("--lvl", (level / 100).toFixed(3));
      stage.classList.toggle("tiger", level >= 100);
      fill.style.width = pct + "%"; meter.setAttribute("aria-valuenow", String(pct));
      var lab = labels[0][1]; labels.forEach(function (l) { if (level >= l[0]) lab = l[1]; });
      status.textContent = lab; pctEl.textContent = pct + "%"; tapsEl.textContent = String(taps); bestEl.textContent = Math.round(best) + "%";
    }
    function sparks(e) {
      if (!burst || reduce) return;
      var r = stage.getBoundingClientRect();
      var cx = e && e.clientX ? e.clientX - r.left : r.width / 2, cy = e && e.clientY ? e.clientY - r.top : r.height / 2;
      for (var i = 0; i < 8; i++) {
        var s = document.createElement("span"); s.className = "spark";
        var ang = Math.random() * Math.PI * 2, dist = 50 + Math.random() * 90;
        s.style.left = cx + "px"; s.style.top = cy + "px";
        s.style.setProperty("--dx", Math.cos(ang) * dist + "px"); s.style.setProperty("--dy", Math.sin(ang) * dist + "px");
        burst.appendChild(s); setTimeout(function (el) { return function () { el.remove(); }; }(s), 850);
      }
    }
    function bump(e) { level = Math.min(100, level + 8 + Math.random() * 4); taps++; best = Math.max(best, level); sparks(e); render(); }
    cat.addEventListener("click", bump);
    charge.addEventListener("click", bump);
    reset.addEventListener("click", function () { level = 0; taps = 0; render(); });
    setInterval(function () { if (level > 0) { level = Math.max(0, level - 1.5); render(); } }, 400);
    render();
  }
})();
