/* THINK 3D – Interaktionen & Animationen (ohne externe Bibliotheken) */
(() => {
  const body = document.body;
  // Animationen laufen auch bei „Bewegung reduzieren“ (z. B. Energiesparmodus); nur Parallax wird dort abgeschaltet
  const reduced = false;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Seiten-Vorhang / Übergänge ---------- */
  const reveal = () => requestAnimationFrame(() => body.classList.add("loaded"));
  if (document.readyState === "complete") reveal(); else window.addEventListener("load", reveal);
  setTimeout(reveal, 1200); // Sicherheitsnetz
  window.addEventListener("pageshow", (e) => { if (e.persisted) { body.classList.remove("leaving"); reveal(); } });

  // Browser mit View-Transitions übernehmen den Übergang selbst
  const nativeVT = "onpagereveal" in window;
  if (!nativeVT && !reduced) {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || a.hasAttribute("download")) return;
      e.preventDefault();
      body.classList.add("leaving");
      setTimeout(() => { location.href = url.href; }, 320);
    });
  }

  /* ---------- Header: Hintergrund, Ein-/Ausblenden, Fortschritt ---------- */
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".progress");
  const toTop = document.querySelector(".to-top");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle("scrolled", y > 20);
    if (!body.classList.contains("menu-open")) header?.classList.toggle("hidden", y > 400 && y > lastY);
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop?.classList.toggle("show", y > 700);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

  /* ---------- Mobiles Menü ---------- */
  const toggle = document.querySelector(".nav-toggle");
  toggle?.addEventListener("click", () => {
    const open = body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", open);
  });
  document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => body.classList.remove("menu-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { body.classList.remove("menu-open"); closeLightbox(); } });

  /* ---------- Scroll-Reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
  document.querySelectorAll(".reveal, .clip-reveal, .step, .spec").forEach((el) => io.observe(el));

  // Gestaffelte Verzögerung für Gruppen
  document.querySelectorAll("[data-stagger]").forEach((group) => {
    [...group.children].forEach((child, i) => { child.classList.add("reveal"); child.style.setProperty("--d", `${i * 0.1}s`); io.observe(child); });
  });

  /* ---------- Statement: Wörter beim Scrollen aufleuchten ---------- */
  document.querySelectorAll(".statement").forEach((el) => {
    const accents = (el.dataset.accent || "").split(",").map((s) => s.trim().toLowerCase());
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => {
      const cls = accents.includes(w.replace(/[.,!?]/g, "").toLowerCase()) ? "word accent" : "word";
      return `<span class="${cls}">${w}</span>`;
    }).join(" ");
    const words = el.querySelectorAll(".word");
    const light = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("lit", i < n));
    };
    if (reduced) words.forEach((w) => w.classList.add("lit"));
    else { window.addEventListener("scroll", light, { passive: true }); light(); }
  });

  if (!reduced && finePointer) {
    body.classList.add("has-pointer");

    /* ---------- Cursor-Glow ---------- */
    const glow = document.querySelector(".cursor-glow");
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    window.addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const loop = () => { gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12; if (glow) glow.style.transform = `translate(${gx}px, ${gy}px)`; requestAnimationFrame(loop); };
    loop();

    /* ---------- Karten: Lichtkante folgt der Maus + leichtes Kippen ---------- */
    document.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        const rx = ((y / r.height) - 0.5) * -6, ry = ((x / r.width) - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });

    /* ---------- Magnetische Buttons ---------- */
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--bx", `${(e.clientX - r.left - r.width / 2) * 0.18}px`);
        btn.style.setProperty("--by", `${(e.clientY - r.top - r.height / 2) * 0.25}px`);
      });
      btn.addEventListener("pointerleave", () => { btn.style.setProperty("--bx", "0px"); btn.style.setProperty("--by", "0px"); });
    });

    /* ---------- Tesserakt reagiert auf die Maus ---------- */
    const tilt = document.querySelector(".tess-tilt");
    if (tilt) {
      window.addEventListener("pointermove", (e) => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        tilt.style.transform = `rotateY(${x * 30}deg) rotateX(${-y * 22}deg)`;
      }, { passive: true });
    }
  }

  /* ---------- Parallax für markierte Bilder ---------- */
  const parallax = [...document.querySelectorAll("[data-parallax]")];
  if (parallax.length && !calm) {
    const run = () => {
      parallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        const speed = parseFloat(el.dataset.parallax) || 0.12;
        const off = (r.top + r.height / 2 - innerHeight / 2) * speed;
        el.style.translate = `0 ${off.toFixed(1)}px`;
      });
    };
    window.addEventListener("scroll", run, { passive: true });
    run();
  }

  /* ---------- Lightbox für Galerien ---------- */
  let lb;
  function closeLightbox() { lb?.classList.remove("open"); }
  document.querySelectorAll(".gallery figure").forEach((fig) => {
    fig.tabIndex = 0;
    const open = () => {
      if (!lb) {
        lb = document.createElement("div");
        lb.className = "lightbox";
        lb.innerHTML = '<button type="button" aria-label="Schließen">×</button><img alt="">';
        lb.addEventListener("click", closeLightbox);
        body.appendChild(lb);
      }
      const img = fig.querySelector("img");
      lb.querySelector("img").src = img.currentSrc || img.src;
      lb.querySelector("img").alt = img.alt;
      requestAnimationFrame(() => lb.classList.add("open"));
    };
    fig.addEventListener("click", open);
    fig.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
  });

  /* ---------- Kontaktformular → E-Mail-Programm ---------- */
  const form = document.querySelector("#contact-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const status = form.querySelector(".form-status");
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const d = new FormData(form);
    const subject = `Anfrage: ${d.get("leistung")} – ${d.get("name")}`;
    const text = [
      `Name: ${d.get("name")}`,
      `E-Mail: ${d.get("email")}`,
      d.get("telefon") ? `Telefon: ${d.get("telefon")}` : null,
      `Leistung: ${d.get("leistung")}`,
      "",
      d.get("nachricht"),
    ].filter((l) => l !== null).join("\n");
    location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    if (status) status.textContent = "Ihr E-Mail-Programm öffnet sich – bitte dort nur noch auf „Senden“ klicken.";
  });

  /* ---------- Jahr im Footer ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
