/* ============================================================
   motion.js — reveal-on-scroll, headline word-stagger, magnetic,
   count-up numbers, tilt, scrollytelling progress.
   ============================================================ */
(function () {

  // --- HEADLINE WORD STAGGER ---
  function splitWords() {
    document.querySelectorAll(".reveal-stagger").forEach(el => {
      if (el.dataset.split) return;
      el.dataset.split = "1";
      // Walk text nodes, wrap each word in a span
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      let wordIndex = 0;
      nodes.forEach(node => {
        const text = node.nodeValue;
        if (!text.trim()) return;
        const frag = document.createDocumentFragment();
        text.split(/(\s+)/).forEach(token => {
          if (/^\s+$/.test(token)) {
            frag.appendChild(document.createTextNode(token));
          } else if (token.length) {
            const span = document.createElement("span");
            span.className = "word";
            span.textContent = token;
            span.style.transitionDelay = (wordIndex * 50) + "ms";
            wordIndex++;
            frag.appendChild(span);
          }
        });
        node.parentNode.replaceChild(frag, node);
      });
    });
  }

  // --- REVEAL OBSERVER ---
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in", "in");
        revealIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });

  function bindReveal() {
    document.querySelectorAll(
      ".reveal, .reveal-stagger, .reveal-children, .reveal-scale, .reveal-left, .reveal-right"
    ).forEach(el => revealIO.observe(el));
  }

  // --- COUNT-UP ---
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const prefix = el.dataset.prefix || "";
      const dur = parseInt(el.dataset.duration || "1600", 10);
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1, (now - start) / dur);
        // Cubic ease-out — fast start, slow finish
        const eased = 1 - Math.pow(1 - t, 3);
        const v = Math.round(target * eased);
        el.innerHTML = prefix + v.toLocaleString("ro-RO") + suffix;
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          // Landing pulse — brief scale pop
          const parent = el.closest(".big-num") || el;
          parent.classList.add("count-landed");
          setTimeout(() => parent.classList.remove("count-landed"), 500);
        }
      }
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  }, { threshold: 0.3 });

  function bindCount() {
    document.querySelectorAll("[data-count]").forEach(el => countIO.observe(el));
  }

  // --- MAGNETIC BUTTONS ---
  function bindMagnetic() {
    document.querySelectorAll(".magnetic, [data-magnetic]").forEach(el => {
      const strength = parseFloat(el.dataset.magnetic || "0.3");
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  // --- TILT (mild parallax on cards) ---
  function bindTilt() {
    document.querySelectorAll(".tilt, [data-tilt]").forEach(el => {
      const max = parseFloat(el.dataset.tilt || "6");
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (py - 0.5) * -max * 2;
        const ry = (px - 0.5) * max * 2;
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  // --- SCROLLY-TELLING (active step on viewport center) ---
  function bindScrolly() {
    const steps = document.querySelectorAll(".scrolly-steps > div[data-step]");
    if (!steps.length) return;
    const sticky = document.querySelector(".scrolly-sticky");
    function update() {
      let activeId = null;
      const mid = window.innerHeight / 2;
      steps.forEach(step => {
        const r = step.getBoundingClientRect();
        if (r.top < mid && r.bottom > mid) activeId = step.dataset.step;
      });
      steps.forEach(step => step.classList.toggle("active", step.dataset.step === activeId));
      if (sticky && activeId) {
        sticky.querySelectorAll("[data-step-target]").forEach(t => {
          t.classList.toggle("active", t.dataset.stepTarget === activeId);
        });
      }
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // --- ROTATOR (cycling word) ---
  function bindRotator() {
    document.querySelectorAll(".rotator-slot").forEach(slot => {
      const opts = [...slot.querySelectorAll(".opt")];
      if (opts.length < 2) return;
      let i = 0;
      opts[0].classList.add("active");
      setInterval(() => {
        opts[i].classList.remove("active");
        opts[i].classList.add("out");
        const prev = i;
        i = (i + 1) % opts.length;
        opts[i].classList.remove("out");
        opts[i].classList.add("active");
        setTimeout(() => opts[prev].classList.remove("out"), 600);
      }, 2400);
    });
  }

  // --- STORY SECTION FADE-IN ---
  const storyIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        storyIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
  function bindStory() {
    document.querySelectorAll(".story-section, .glitch-target").forEach(el => storyIO.observe(el));
  }

  // --- HERO SUBTLE PARALLAX ---
  function bindParallax() {
    const hero = document.querySelector(".story-hero");
    if (!hero || matchMedia("(hover: none)").matches) return;
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      hero.style.transform = `translateY(${y * 0.18}px)`;
    }, { passive: true });
  }

  // --- VISION-LINE scroll-tied progress ---
  function bindVisionLine() {
    const vls = document.querySelectorAll(".vision-line .vl");
    if (!vls.length) return;
    vls.forEach(vl => {
      const nodes = [...vl.querySelectorAll(".vl-node")];
      function update() {
        const r = vl.getBoundingClientRect();
        const vh = window.innerHeight;
        // progress = 0 when top hits 70% viewport, 1 when bottom passes 30%
        const total = r.height + vh * 0.5;
        const traveled = vh * 0.7 - r.top;
        const t = Math.max(0, Math.min(1, traveled / total));
        const pct = (t * 100).toFixed(1) + "%";
        vl.style.setProperty("--vl-progress", pct);
        const activeIndex = Math.min(nodes.length - 1, Math.floor(t * nodes.length));
        nodes.forEach((n, idx) => {
          n.classList.toggle("passed", idx < activeIndex);
          n.classList.toggle("active", idx === activeIndex);
        });
      }
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      update();
    });
  }

  // --- INIT ---
  function init() {
    splitWords();
    bindReveal();
    bindCount();
    bindMagnetic();
    bindTilt();
    bindScrolly();
    bindRotator();
    bindStory();
    bindVisionLine();
    bindParallax();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
