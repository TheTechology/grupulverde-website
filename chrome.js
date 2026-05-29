/* ============================================================
   chrome.js — injects nav + footer + cursor + scroll progress
   Loaded by every page via <script src="chrome.js" defer></script>
   ============================================================ */
(function () {

  const PAGES = [
    { href: "index.html",    ro: "Acasă",         en: "Home",          slug: "home" },
    { href: "misiune.html",  ro: "Misiunea",       en: "Mission",       slug: "misiune" },
    {
      href: "programe.html", ro: "Programe",       en: "Programs",      slug: "programe",
      sub: [
        { href: "program-digital.html", ro: "Educație Digitală & AI",  en: "Digital Education & AI",    slug: "program-digital" },
        { href: "program-mediu.html",   ro: "Mediu & Biodiversitate",  en: "Environment & Biodiversity", slug: "program-mediu" },
        { href: "program-gen.html",     ro: "Tineret, Gen & Activism", en: "Youth, Gender & Activism",   slug: "program-gen" },
        { href: "program-rural.html",   ro: "Comunități Rurale",       en: "Rural Communities",          slug: "program-rural" },
      ]
    },
    { href: "impact.html",    ro: "Impact",         en: "Impact",        slug: "impact" },
    { href: "centrul.html",   ro: "Centrul 2035",   en: "Centre 2035",   slug: "centrul" },
    { href: "parteneri.html", ro: "Parteneri",      en: "Partners",      slug: "parteneri" },
    { href: "contact.html",   ro: "Contact",        en: "Contact",       slug: "contact" },
  ];

  const LOGO_IMG = `<img src="assets/logo.svg" alt="Asociatia Grupul Verde" loading="eager" class="gv-logo-img">`;

  // --- LANGUAGE STATE ---
  function getLang() {
    try { return localStorage.getItem("gv-lang") || "ro"; } catch (e) { return "ro"; }
  }
  function setLang(lang) {
    try { localStorage.setItem("gv-lang", lang); } catch (e) {}
    document.body.setAttribute("data-lang", lang);
    document.documentElement.setAttribute("lang", lang);
    // Bilingual SEO: update meta description and title dynamically
    const _descMeta = document.querySelector('meta[name="description"]');
    if (_descMeta) {
      const _val = lang === "en" ? _descMeta.dataset.en : _descMeta.dataset.ro;
      if (_val) _descMeta.content = _val;
    }
    const _titleEl = document.querySelector("title");
    if (_titleEl && _titleEl.dataset.ro) {
      _titleEl.textContent = lang === "en" && _titleEl.dataset.en ? _titleEl.dataset.en : _titleEl.dataset.ro;
    }
    document.querySelectorAll("[data-lang-btn]").forEach(b => {
      b.classList.toggle("active", b.dataset.langBtn === lang);
    });
    window.dispatchEvent(new CustomEvent("gv-lang-change", { detail: { lang } }));
  }
  window.gvSetLang = setLang;
  window.gvGetLang = getLang;

  // --- NAV INJECTION ---
  function buildNav(currentSlug) {
    const isProgramSub = currentSlug.startsWith("program-");

    const links = PAGES.filter(p => p.slug !== "home").map(p => {
      const isActive = p.slug === currentSlug || (p.slug === "programe" && isProgramSub);
      const activeClass = isActive ? " active" : "";

      if (p.sub) {
        const subItems = p.sub.map(s => {
          const subActive = s.slug === currentSlug ? " active" : "";
          return `<a class="gv-drop-item${subActive}" href="${s.href}">
            <span class="gv-di-dot"></span>
            <span><span class="ro">${s.ro}</span><span class="en">${s.en}</span></span>
          </a>`;
        }).join("");

        return `<div class="gv-drop${isActive ? " has-active" : ""}">
          <a class="gv-link gv-drop-trigger${activeClass}" href="${p.href}">
            <span class="ro">${p.ro}</span><span class="en">${p.en}</span>
            <svg class="dd-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </a>
          <div class="gv-drop-panel" role="menu">
            <div class="gdp-inner">${subItems}</div>
          </div>
        </div>`;
      }

      return `<a class="gv-link${activeClass}" href="${p.href}"><span class="ro">${p.ro}</span><span class="en">${p.en}</span></a>`;
    }).join("");

    return `
      <header class="gv-nav" id="gv-nav">
        <div class="shell gv-nav-inner">
          <a class="gv-brand" href="index.html" aria-label="Asociatia Grupul Verde — Acasă" style="display:flex;align-items:center;">
            ${LOGO_IMG}
          </a>
          <button class="gv-burger" aria-label="Deschide meniu" aria-expanded="false" data-burger>
            <span class="gv-burger-bars" aria-hidden="true">
              <span class="gv-burger-bar"></span>
              <span class="gv-burger-bar"></span>
              <span class="gv-burger-bar"></span>
            </span>
          </button>
          <nav class="gv-nav-links" data-nav-links aria-label="Navigare principală">
            ${links}
            <div class="gv-mobile-lang" role="group" aria-label="Limbă">
              <button data-lang-btn="ro">RO</button>
              <button data-lang-btn="en">EN</button>
            </div>
          </nav>
          <div class="gv-nav-spacer"></div>
          <div class="gv-lang" role="group" aria-label="Limbă">
            <button data-lang-btn="ro">RO</button>
            <button data-lang-btn="en">EN</button>
          </div>
          <a class="gv-cta" href="doneaza.html">
            <span class="ro">Donează</span><span class="en">Donate</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </a>
        </div>
      </header>`;
  }

  // --- FOOTER INJECTION ---
  function buildFooter() {
    return `
      <footer class="gv-footer">
        <div class="shell">
          <div class="gv-footer-grid">
            <div class="gv-foot-brand">
              <a href="index.html" aria-label="Asociatia Grupul Verde" style="display:inline-block;margin-bottom:20px;background:#fff;border-radius:16px;padding:14px 22px;">
                <img src="assets/logo.svg" style="height:72px;width:auto;display:block;" alt="Asociatia Grupul Verde" loading="lazy">
              </a>
              <div class="gv-foot-cisco" style="display:flex;align-items:center;gap:10px;margin-top:16px;padding:10px 14px;background:rgba(4,159,217,0.12);border:1px solid rgba(4,159,217,0.3);border-radius:8px;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#049fd9" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
                <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#049fd9;"><span class="ro">Cisco Networking Academy — Partener Oficial</span><span class="en">Cisco Networking Academy — Official Partner</span></span>
              </div>
              <div class="gv-foot-social" style="display:flex;gap:12px;margin-top:20px;">
                <a href="https://www.facebook.com/grupulverde" target="_blank" rel="noopener" aria-label="Facebook" style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);color:var(--color-wise-green);transition:background 0.2s;" onmouseover="this.style.background='rgba(159,232,112,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </a>
                <a href="https://www.instagram.com/grupulverde" target="_blank" rel="noopener" aria-label="Instagram" style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);color:var(--color-wise-green);transition:background 0.2s;" onmouseover="this.style.background='rgba(159,232,112,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                </a>
                <a href="https://www.youtube.com/@grupulverde" target="_blank" rel="noopener" aria-label="YouTube" style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);color:var(--color-wise-green);transition:background 0.2s;" onmouseover="this.style.background='rgba(159,232,112,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-1.96C18.88 4 12 4 12 4s-6.88 0-8.6.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 1.96C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="#163300"/></svg>
                </a>
                <a href="https://www.linkedin.com/company/grupul-verde" target="_blank" rel="noopener" aria-label="LinkedIn" style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);color:var(--color-wise-green);transition:background 0.2s;" onmouseover="this.style.background='rgba(159,232,112,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
                </a>
                <a href="https://www.tiktok.com/@grupulverde" target="_blank" rel="noopener" aria-label="TikTok" style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);color:var(--color-wise-green);transition:background 0.2s;" onmouseover="this.style.background='rgba(159,232,112,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.19 8.19 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z"/></svg>
                </a>
              </div>
            </div>
            <div class="gv-foot-col">
              <h4><span class="ro">Organizație</span><span class="en">Organisation</span></h4>
              <ul>
                <li><a href="misiune.html"><span class="ro">Misiunea noastră</span><span class="en">Our mission</span></a></li>
                <li><a href="impact.html">Impact</a></li>
                <li><a href="centrul.html"><span class="ro">Centrul 2035</span><span class="en">Centre 2035</span></a></li>
                <li><a href="parteneri.html"><span class="ro">Parteneri</span><span class="en">Partners</span></a></li>
              </ul>
            </div>
            <div class="gv-foot-col">
              <h4><span class="ro">Programe</span><span class="en">Programs</span></h4>
              <ul>
                <li><a href="program-digital.html"><span class="ro">Educație Digitală & AI</span><span class="en">Digital Education & AI</span></a></li>
                <li><a href="program-mediu.html"><span class="ro">Mediu & Biodiversitate</span><span class="en">Environment & Biodiversity</span></a></li>
                <li><a href="program-gen.html"><span class="ro">Tineret, Gen & Activism</span><span class="en">Youth, Gender & Activism</span></a></li>
                <li><a href="program-rural.html"><span class="ro">Comunități Rurale</span><span class="en">Rural Communities</span></a></li>
                <li><a href="programe.html"><span class="ro">Toate programele →</span><span class="en">All programs →</span></a></li>
              </ul>
            </div>
            <div class="gv-foot-col">
              <h4><span class="ro">Implică-te</span><span class="en">Get involved</span></h4>
              <ul>
                <li><a href="doneaza.html"><span class="ro">Donează</span><span class="en">Donate</span></a></li>
                <li><a href="doneaza.html#redirect"><span class="ro">Redirecționează 3,5%</span><span class="en">Redirect 3.5% tax</span></a></li>
                <li><a href="contact.html"><span class="ro">Voluntariat</span><span class="en">Volunteer</span></a></li>
                <li><a href="contact.html"><span class="ro">Parteneriat</span><span class="en">Partnership</span></a></li>
              </ul>
            </div>
            <div class="gv-foot-col">
              <h4><span class="ro">Contact</span><span class="en">Reach us</span></h4>
              <p>Str. Alexandru Ioan Cuza<br/>nr. 64/65, Adjud<br/>jud. Vrancea, România</p>
              <p style="margin-top: 12px;">
                <a href="mailto:office@grupulverde.ro">office@grupulverde.ro</a><br/>
                <a href="tel:+40374962748">+40 374 962 748</a>
              </p>
            </div>
          </div>
          <div class="gv-foot-mega">grupulverde.ro</div>
          <div class="gv-foot-legal">
            <span>© 2026 Asociația Grupul Verde · CIF 44109108</span>
            <span><span class="ro">IBAN</span><span class="en">IBAN</span> · RO57 BREL 0005 6012 6292 0100 · Libra Internet Bank</span>
            <span><span class="ro">„Transformăm pixelii în oxigen."</span><span class="en">"Turning pixels into oxygen."</span></span>
          </div>
        </div>
      </footer>`;
  }

  // --- CURSOR ---
  function mountCursor() {
    if (matchMedia("(hover: none)").matches) return;
    const dot = document.createElement("div"); dot.className = "cursor";
    const ring = document.createElement("div"); ring.className = "cursor-ring";
    const label = document.createElement("div"); label.className = "cursor-label";
    document.body.append(dot, ring, label);
    let rx = 0, ry = 0, mx = 0, my = 0;
    document.addEventListener("mousemove", e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
      label.style.transform = `translate(${mx + 40}px, ${my + 30}px)`;
    });
    function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    }
    loop();
    document.addEventListener("mouseover", e => {
      const interactive = e.target.closest("a, button, input, textarea, select, .pillar, .surface, .logo-cell, .ev, [data-hover], [data-cursor]");
      if (interactive) {
        dot.classList.add("is-hover");
        ring.classList.add("is-hover");
        const txt = interactive.dataset.cursor || "";
        if (txt) { label.textContent = txt; label.classList.add("show"); }
      }
      const dark = e.target.closest(".gv-footer, .donate-info, .impact-map-wrap, .ph.dark, .metrics-band, .unesco-feature, .quote-band, .fact-mq, [data-dark-cursor]");
      if (dark) { dot.classList.add("is-dark"); ring.classList.add("is-dark"); }
      else { dot.classList.remove("is-dark"); ring.classList.remove("is-dark"); }
    });
    document.addEventListener("mouseout", e => {
      const interactive = e.target.closest("a, button, input, textarea, select, .pillar, .surface, .logo-cell, .ev, [data-hover], [data-cursor]");
      if (interactive) {
        dot.classList.remove("is-hover"); ring.classList.remove("is-hover"); label.classList.remove("show");
      }
    });
    document.addEventListener("mouseleave", () => { dot.style.opacity = "0"; ring.style.opacity = "0"; label.style.opacity = "0"; });
    document.addEventListener("mouseenter", () => { dot.style.opacity = "1"; ring.style.opacity = "1"; });
  }

  // --- SCROLL PROGRESS ---
  function mountScrollProgress() {
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.innerHTML = "<span></span>";
    document.body.appendChild(bar);
    const fill = bar.firstElementChild;
    function update() {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? (window.scrollY / h) * 100 : 0;
      fill.style.width = p + "%";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  // --- NAV SCROLL STATE + BURGER + DROPDOWN ---
  function mountNavState() {
    const nav = document.getElementById("gv-nav");
    if (!nav) return;

    function update() { nav.classList.toggle("scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", update, { passive: true });
    update();

    // Burger toggle
    const burger = nav.querySelector("[data-burger]");
    const navLinks = nav.querySelector("[data-nav-links]");
    if (burger && navLinks) {
      burger.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");
        burger.setAttribute("aria-expanded", open);
      });
    }

    // Dropdown — mobile: click to toggle; desktop: CSS :hover handles it
    nav.querySelectorAll(".gv-drop-trigger").forEach(trigger => {
      trigger.addEventListener("click", e => {
        if (window.innerWidth <= 980) {
          e.preventDefault();
          const drop = trigger.closest(".gv-drop");
          drop.classList.toggle("open");
        }
      });
    });

    // Close nav on outside click
    document.addEventListener("click", e => {
      if (navLinks && navLinks.classList.contains("open") && !nav.contains(e.target)) {
        navLinks.classList.remove("open");
        burger && burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // --- PAGE READY (fade-in) ---
  function mountPageReady() {
    const wrap = document.querySelector(".page-wrap");
    if (!wrap) return;
    requestAnimationFrame(() => { wrap.classList.add("ready"); });
  }

  // --- BOOTSTRAP ---
  function init() {
    const slug = document.body.dataset.page || "home";
    document.body.insertAdjacentHTML("afterbegin", buildNav(slug));
    document.body.insertAdjacentHTML("beforeend", buildFooter());

    mountCursor();
    mountScrollProgress();
    mountNavState();
    mountPageReady();

    // Support ?lang=en URL param so Google can index both language versions
    const _urlLang = new URLSearchParams(window.location.search).get("lang");
    setLang((_urlLang === "en" || _urlLang === "ro") ? _urlLang : getLang());
    document.querySelectorAll("[data-lang-btn]").forEach(b => {
      b.addEventListener("click", () => setLang(b.dataset.langBtn));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
