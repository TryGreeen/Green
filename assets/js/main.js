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
  if (form) {
    const status = form.querySelector(".form-status");
    const input = form.querySelector('input[type="file"]');
    const list = form.querySelector(".file-list");
    const drop = form.querySelector(".file-drop");
    const MAX_FILES = 5, MAX_FILE = 10 * 1024 * 1024, MAX_TOTAL = 20 * 1024 * 1024;
    let files = [];
    const say = (text, ok = false) => { if (status) { status.textContent = text; status.classList.toggle("ok", ok); } };
    const mb = (n) => n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1).replace(".", ",") + " MB";
    const render = () => {
      if (!list) return;
      list.innerHTML = "";
      files.forEach((f, i) => {
        const li = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = `${f.name} (${mb(f.size)})`;
        const del = document.createElement("button");
        del.type = "button"; del.textContent = "×"; del.setAttribute("aria-label", `${f.name} entfernen`);
        del.addEventListener("click", () => { files.splice(i, 1); render(); });
        li.append(name, del); list.append(li);
      });
    };
    const add = (picked) => {
      say("");
      for (const f of picked) {
        if (files.length >= MAX_FILES) { say(`Bitte höchstens ${MAX_FILES} Dateien anhängen.`); break; }
        if (f.size > MAX_FILE) { say(`„${f.name}“ ist zu groß (max. 10 MB pro Datei).`); continue; }
        if (files.reduce((s, x) => s + x.size, 0) + f.size > MAX_TOTAL) { say("Die Dateien sind zusammen zu groß (max. 20 MB)."); break; }
        if (!files.some((x) => x.name === f.name && x.size === f.size)) files.push(f);
      }
      render();
    };
    input?.addEventListener("change", () => { add([...input.files]); input.value = ""; });
    ["dragenter", "dragover"].forEach((t) => drop?.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("drag"); }));
    ["dragleave", "drop"].forEach((t) => drop?.addEventListener(t, () => drop.classList.remove("drag")));
    drop?.addEventListener("drop", (e) => { e.preventDefault(); add([...e.dataTransfer.files]); });

    const t = form.querySelector('input[name="t"]');
    if (t) t.value = Date.now();
    const params = new URLSearchParams(location.search);
    if (params.get("gesendet")) say("Danke! Ihre Anfrage ist angekommen. Ich melde mich schnellstmöglich.", true);
    if (params.get("fehler")) say(params.get("fehler"));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const d = new FormData(form);
      d.delete("dateien[]");
      files.forEach((f) => d.append("dateien[]", f, f.name));
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      say("Wird gesendet …", true);
      try {
        const res = await fetch(form.action, { method: "POST", body: d, headers: { Accept: "application/json" } });
        const data = await res.json();
        say(data.message, data.ok);
        if (data.ok) { form.reset(); files = []; render(); if (t) t.value = Date.now(); }
      } catch {
        say(`Der Versand hat gerade nicht geklappt. Bitte schreiben Sie direkt an ${form.dataset.to}.`);
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ---------- Jahr im Footer ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
