/* =========================================================
   Sai Kumar Vemula — Portfolio
   Lean interactions: theme toggle, mobile menu, scroll-spy,
   reveal-on-scroll, copy email, certifications expand.
   ========================================================= */

(() => {
  const root = document.documentElement;

  /* ----- Theme toggle (light default, persisted) ----- */
  const STORAGE_KEY = "skv-ui";
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "dark" || saved === "light") {
    root.setAttribute("data-ui", saved);
  }
  const modeBtn = document.getElementById("modeToggle");
  modeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-ui") === "dark" ? "light" : "dark";
    root.setAttribute("data-ui", next);
    localStorage.setItem(STORAGE_KEY, next);
  });

  /* ----- Mobile nav menu ----- */
  const nav = document.querySelector(".nav");
  const navToggle = document.getElementById("navToggle");
  navToggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("menu-open");
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    updateNavReveal();
  });
  document.querySelectorAll(".nav-links a").forEach(a => {
    a.addEventListener("click", () => {
      nav?.classList.remove("menu-open");
      navToggle?.classList.remove("is-open");
      navToggle?.setAttribute("aria-expanded", "false");
    });
  });

  /* ----- Nav reveal: hidden over the home hero, shown once scrolling ----- */
  function updateNavReveal() {
    if (!nav) return;
    const show = window.scrollY > 64 || nav.classList.contains("menu-open");
    nav.classList.toggle("nav--show", show);
  }
  window.addEventListener("scroll", updateNavReveal, { passive: true });
  window.addEventListener("resize", updateNavReveal);
  updateNavReveal();

  /* ----- Scroll-spy on nav ----- */
  const navLinks = [...document.querySelectorAll(".nav-links a")];
  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const headerH = 80;

  function onScrollSpy() {
    const y = window.scrollY + headerH + 60;
    let currentId = sections[0]?.id || "";
    for (const sec of sections) {
      if (y >= sec.offsetTop) currentId = sec.id;
    }
    navLinks.forEach(a => {
      a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
    });
  }
  if (sections.length) {
    window.addEventListener("scroll", onScrollSpy, { passive: true });
    window.addEventListener("resize", onScrollSpy);
    onScrollSpy();
  }

  /* ----- Auto-add reveal class to grouped items ----- */
  document.querySelectorAll(".stat, .tech-item, .cert-card, .edu-card, .about-body")
    .forEach(el => {
      if (!el.classList.contains("reveal")) el.classList.add("reveal");
    });

  /* ----- Staggered reveals for grid children ----- */
  const STAGGER_MS = 80;
  [".stats-grid", ".tech-grid", ".cert-grid"]
    .forEach(sel => {
      document.querySelectorAll(sel).forEach(grid => {
        [...grid.children].forEach((child, i) => {
          if (child.classList.contains("reveal")) {
            child.style.transitionDelay = `${i * STAGGER_MS}ms`;
          }
        });
      });
    });

  /* ----- Skills: sweep the logos, one at a time -----
     Delays are stamped across ALL logos in document order, not per-grid,
     so the sweep reads as one wave crossing the whole section rather than
     five grids pulsing in parallel. Gated on visibility so it isn't
     animating off screen. */
  const skillsSection = document.getElementById("skills");
  if (skillsSection) {
    const logos = [...skillsSection.querySelectorAll(".tech-logo")];
    const CYCLE_S = 9;
    logos.forEach((logo, i) => {
      logo.style.setProperty("--pulse-delay", `${(i * CYCLE_S / logos.length).toFixed(2)}s`);
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          skillsSection.classList.toggle("skills-live", entry.isIntersecting);
        });
      }, { threshold: 0 }).observe(skillsSection);
    } else {
      skillsSection.classList.add("skills-live");
    }
  }

  /* ----- Reveal on scroll (single observer) ----- */
  const reveal = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveal.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveal.forEach(el => io.observe(el));
  } else {
    reveal.forEach(el => el.classList.add("in-view"));
  }

  /* ----- Stat number count-up ----- */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const countTargets = document.querySelectorAll("[data-count-to]");

  function animateCount(el) {
    const target = parseInt(el.dataset.countTo, 10) || 0;
    const suffix = el.dataset.suffix || "";
    if (prefersReducedMotion) { el.textContent = target + suffix; return; }
    const duration = 1200;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      el.textContent = Math.round(target * eased) + (t === 1 ? suffix : "");
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window && countTargets.length) {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    countTargets.forEach(el => countIO.observe(el));
  } else {
    countTargets.forEach(animateCount);
  }

  /* ----- Copy email button ----- */
  document.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        const original = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = original; }, 1100);
      } catch {
        /* clipboard might be blocked — no-op */
      }
    });
  });

  /* ----- Contact form -----
     GitHub Pages is static, so there's nothing to POST to. Submitting
     composes a prefilled email in the visitor's own client instead —
     no third-party endpoint, no key to leak. */
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    const note = document.getElementById("formNote");
    const messageBox = document.getElementById("contactMessage");

    /* Starters drop a first line into the box and double as the subject,
       which used to come from the removed topic dropdown. */
    let chosenSubject = "";
    contactForm.querySelectorAll(".prompt-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const prompt = chip.getAttribute("data-prompt") || "";
        chosenSubject = chip.getAttribute("data-subject") || "";

        contactForm.querySelectorAll(".prompt-chip").forEach(c => {
          c.classList.toggle("is-active", c === chip);
        });

        messageBox.value = prompt;
        messageBox.focus();
        /* drop the caret at the end so they type straight into it */
        messageBox.setSelectionRange(prompt.length, prompt.length);
      });
    });

    /* Paste the Web3Forms access key here (web3forms.com — enter your email,
       the key arrives by mail). It is designed to be public, so it is safe in
       client-side source. While it is blank the form falls back to mailto, so
       the page keeps working either way. */
    const WEB3FORMS_KEY = "bf8e1317-b50d-4c00-9f64-b92c024e0283";
    const TO_EMAIL = "svemula127@gmail.com";

    const setNote = (text, state) => {
      if (!note) return;
      note.textContent = text;
      note.classList.remove("is-ok", "is-err");
      if (state) note.classList.add(state);
    };

    function sendViaMailto(subject, body) {
      window.location.href =
        `mailto:${TO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setNote("Opening your email app…");
      setTimeout(() => setNote(""), 4000);
    }

    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!contactForm.reportValidity()) return;

      const data = new FormData(contactForm);
      const name = (data.get("name") || "").toString().trim();
      const email = (data.get("email") || "").toString().trim();
      const message = (data.get("message") || "").toString().trim();
      const subject = chosenSubject ? `${chosenSubject} — ${name}` : `Portfolio enquiry — ${name}`;

      if (!WEB3FORMS_KEY) {
        sendViaMailto(subject, `${message}\n\n—\n${name}\n${email}`);
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalLabel = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }
      setNote("Sending…");

      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          /* Web3Forms renders each non-reserved key as a labelled row, in the
             order given — so the key names below ARE the email's layout, and
             the order is chosen for scanning on a phone. access_key, subject,
             from_name, replyto and botcheck are reserved and never rendered. */
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject,
            from_name: "Portfolio contact form",
            replyto: email,
            botcheck: (data.get("botcheck") || "").toString(),

            About: chosenSubject || "General enquiry",
            Name: name,
            Email: email,
            Message: message,
            Received: new Date().toLocaleString("en-US", {
              dateStyle: "medium", timeStyle: "short"
            }),
            Page: location.href
          })
        });
        const out = await res.json();

        if (out.success) {
          contactForm.reset();
          chosenSubject = "";
          contactForm.querySelectorAll(".prompt-chip")
            .forEach(c => c.classList.remove("is-active"));
          setNote("Thanks — your message is on its way. I'll reply soon.", "is-ok");
        } else {
          throw new Error(out.message || "Submission rejected");
        }
      } catch (err) {
        /* network down, key wrong, quota hit — never strand the visitor */
        setNote("Couldn't send from here — opening your email app instead…", "is-err");
        setTimeout(() => sendViaMailto(subject, `${message}\n\n—\n${name}\n${email}`), 1200);
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalLabel; }
      }
    });
  }

  /* ----- Certifications expand ----- */
  const certToggle = document.getElementById("certToggle");
  const certMore = document.getElementById("certMore");
  certToggle?.addEventListener("click", () => {
    if (!certMore) return;
    const open = certMore.hasAttribute("hidden");
    certMore.toggleAttribute("hidden", !open);
    certToggle.setAttribute("aria-expanded", String(open));
    certToggle.textContent = open ? "Show fewer ↑" : "View all certifications →";
  });

  /* ----- Sticky-scroll projects ----- */
  const projScroller = document.querySelector(".proj-scroller");
  const projSlides = [...document.querySelectorAll(".proj-slide")];
  const projNum = document.querySelector(".proj-num");
  const projBarFill = document.querySelector(".proj-bar span");

  function syncProjects() {
    if (!projScroller || !projSlides.length) return;
    // Disable sticky behavior at narrow widths — CSS already stacks them
    if (window.matchMedia("(max-width: 900px)").matches) {
      projSlides.forEach(s => s.classList.add("is-active"));
      return;
    }
    const rect = projScroller.getBoundingClientRect();
    const total = projScroller.offsetHeight - window.innerHeight;
    const progress = Math.max(0, Math.min(1, -rect.top / Math.max(total, 1)));
    const count = projSlides.length;
    // Slight offset so the LAST slide doesn't only show at exactly progress=1
    const idx = Math.min(count - 1, Math.floor(progress * count * 0.999));
    projSlides.forEach((slide, i) => slide.classList.toggle("is-active", i === idx));
    if (projBarFill) projBarFill.style.width = `${progress * 100}%`;
    if (projNum) {
      const cur = String(idx + 1).padStart(2, "0");
      const tot = String(count).padStart(2, "0");
      projNum.textContent = `${cur} / ${tot}`;
    }
  }

  if (projScroller && projSlides.length) {
    window.addEventListener("scroll", syncProjects, { passive: true });
    window.addEventListener("resize", syncProjects);
    syncProjects();
  }

  /* ----- Footer year ----- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* =========================================================
   Redesign layer — ScrollReveal, Swiper, back-to-top
   Separate IIFE so a missing CDN degrades to the existing
   CSS reveal instead of taking the rest of the page down.
   ========================================================= */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----- ScrollReveal ----- */
  if (window.ScrollReveal && !reduced) {
    /* flags the CSS to stop driving .reveal, so the two systems
       don't both animate the same nodes */
    document.body.classList.add("sr-active");

    /* Sideways entrances push elements past the right edge on narrow
       viewports, which showed up as 192px of horizontal scroll on tablet.
       Below 900px everything enters from the bottom instead. */
    const narrow = window.matchMedia("(max-width: 900px)").matches;
    const side = o => (narrow ? "bottom" : o);

    const sr = ScrollReveal({
      origin: "bottom", distance: narrow ? "34px" : "60px", duration: 1000,
      delay: 200, reset: false, easing: "ease-out"
    });

    sr.reveal(".hero-title",    { origin: "top",   delay: 100 });
    sr.reveal(".hero-lead",     { origin: "top",   delay: 200 });
    sr.reveal(".hero-contact",  { origin: side("left"),  delay: 400 });
    sr.reveal(".hero-actions",  { delay: 500 });
    sr.reveal(".hero-stats",    { delay: 600 });
    /* every section title, so no section starts flat */
    sr.reveal(".section-head",  { origin: "top", delay: 100 });
    sr.reveal(".proj-head",     { origin: "top", delay: 100 });

    sr.reveal(".about-body",    { origin: side("right") });
    sr.reveal(".about-meta",    { origin: side("left") });
    /* NOT .proj-slide: those crossfade via .is-active, and ScrollReveal's
       inline opacity overrode it, leaving two slides stacked and visible. */
    sr.reveal(".skill-block",   { interval: 100 });
    /* logos sweep in a wave rather than a block */
    sr.reveal(".tech-item",     { interval: 40, distance: "26px", duration: 700 });
    sr.reveal(".cert-card",     { interval: 100 });
    sr.reveal(".edu-card",      { interval: 150 });
    sr.reveal(".info-list li",  { origin: side("left"), interval: 120 });
    sr.reveal(".contact-form",  { origin: side("right") });
    sr.reveal(".contact-info",  { origin: side("left") });
  }

  /* ----- Swiper: recommendations ----- */
  const swiperEl = document.querySelector(".testimonial__swiper");
  if (swiperEl && window.Swiper) {
    new Swiper(swiperEl, {
      loop: true,
      spaceBetween: 30,
      autoplay: { delay: 4000, disableOnInteraction: false },
      pagination: { el: ".swiper-pagination", clickable: true },
      breakpoints: { 640: { slidesPerView: 1 }, 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
    });
  }

  /* ----- Back to top ----- */
  const toTop = document.getElementById("toTop");
  if (toTop) {
    let queued = false;
    const sync = () => {
      queued = false;
      toTop.classList.toggle("is-visible", window.scrollY > 500);
    };
    window.addEventListener("scroll", () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(sync);
    }, { passive: true });
    toTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
    sync();
  }
})();


/* =========================================================
   Scroll-linked motion: progress bar, parallax, heading rules
   All reads happen once per frame inside rAF so scrolling never
   thrashes layout, and everything is transform-only.
   ========================================================= */
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".section-head, .proj-head")
      .forEach(el => el.classList.add("is-seen"));
    return;
  }

  const bar = document.getElementById("scrollProgress");
  const artwork = [...document.querySelectorAll(".proj-visual img")];
  let queued = false;

  function frame() {
    queued = false;

    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    }

    /* parallax only for art currently on screen — offscreen cards cost nothing */
    const vh = window.innerHeight;
    for (const img of artwork) {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const progress = (r.top + r.height / 2 - vh / 2) / vh;  // -1 … 1
      img.style.transform = `translate3d(0, ${(progress * -18).toFixed(2)}px, 0) scale(1.06)`;
    }
  }

  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();

  /* heading accent rules draw once, when the heading first arrives */
  const heads = document.querySelectorAll(".section-head, .proj-head");
  if ("IntersectionObserver" in window && heads.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-seen");
        io.unobserve(e.target);
      });
    }, { threshold: 0.25 });
    heads.forEach(h => io.observe(h));
  } else {
    heads.forEach(h => h.classList.add("is-seen"));
  }
})();

/* =========================================================
   ScrollReveal safety net
   SR hides elements (opacity:0) then animates them in via rAF. If those
   frames never arrive — background tab, low-power mode, a throttled
   webview — the content stays invisible with no way to recover.

   Scoped to an explicit list, NOT to [style*="visibility"]: GSAP's
   autoAlpha writes inline visibility too, so the broad selector also
   matched 40 nodes inside #journey and wiped the transforms driving the
   laptop, painting every OS window at once on top of the hero.
   ========================================================= */
(() => {
  if (!window.ScrollReveal) return;

  const SELECTOR = [
    ".hero-title", ".hero-lead", ".hero-actions", ".hero-contact",
    ".hero-stats", ".section-head", ".proj-head", ".about-body",
    ".about-meta", ".skill-block", ".tech-item", ".cert-card",
    ".edu-card", ".info-list li", ".contact-form", ".contact-info"
  ].join(",");

  function rescue() {
    document.querySelectorAll(SELECTOR).forEach(el => {
      if (el.closest("#journey")) return;          // never touch GSAP's territory
      const r = el.getBoundingClientRect();
      /* If the viewport height reads 0 — some embedded/webview contexts do
         that — every in-view test fails and the net never fires, which is
         precisely the situation it exists for. Treat unknown as "show it". */
      const vh = window.innerHeight || document.documentElement.clientHeight || 0;
      const inView = vh === 0 || (r.top < vh && r.bottom > 0 && r.width > 0);
      if (inView && getComputedStyle(el).opacity === "0") {
        el.style.opacity = "1";
        el.style.transform = "none";
      }
    });
  }

  setTimeout(rescue, 2000);
  let queued = false;
  window.addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; rescue(); }, 900);
  }, { passive: true });
})();
