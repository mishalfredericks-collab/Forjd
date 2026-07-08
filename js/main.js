/* FORJD — gold particle fields, scroll reveals, stat counters */

(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Nav scroll state ---------- */

  var nav = document.getElementById("nav");
  var onScroll = function () {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll reveals ---------- */

  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -5% 0px" }
  );

  document.querySelectorAll(".reveal").forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ---------- Stat counters ---------- */

  function animateCount(el) {
    var target = parseInt(el.dataset.count, 10);
    var duration = 1800;
    var start = null;

    function tick(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  var statObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  document.querySelectorAll(".stat__num").forEach(function (el) {
    if (reducedMotion) {
      el.textContent = el.dataset.count;
    } else {
      statObserver.observe(el);
    }
  });

  /* ---------- Gold particle field ---------- */

  function particleField(canvasId, density, drift) {
    var canvas = document.getElementById(canvasId);
    if (!canvas || reducedMotion) return;

    var ctx = canvas.getContext("2d");
    var particles = [];
    var w, h, running = false;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn() {
      var count = Math.floor((w * h) / density);
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.4 + Math.random() * 1.4,
          vy: -(0.08 + Math.random() * 0.25) * drift,
          vx: (Math.random() - 0.5) * 0.12,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.15 + Math.random() * 0.5
        });
      }
    }

    function frame(ts) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(ts / 2400 + p.phase) * 0.15;
        if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
        if (p.x < -4) p.x = w + 4;
        if (p.x > w + 4) p.x = -4;

        var twinkle = 0.6 + 0.4 * Math.sin(ts / 900 + p.phase * 3);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(216, 178, 102, " + (p.alpha * twinkle).toFixed(3) + ")";
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    /* only animate while on screen */
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !running) {
          running = true;
          requestAnimationFrame(frame);
        } else if (!entry.isIntersecting) {
          running = false;
        }
      });
    }).observe(canvas);

    window.addEventListener("resize", function () {
      resize();
      spawn();
    });

    resize();
    spawn();
  }

  particleField("particles", 9000, 1);
  particleField("particles-end", 16000, 0.6);
})();
