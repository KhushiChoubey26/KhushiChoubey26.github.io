(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const root = document.documentElement;

  /* ---------- Theme ---------- */
  const themeBtn = document.querySelector("[data-theme-toggle]");
  const savedTheme = localStorage.getItem("kc-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }
  themeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("kc-theme", next);
    playClick();
  });

  /* ---------- Optional sound (off by default) ---------- */
  let soundOn = localStorage.getItem("kc-sound") === "1";
  const soundBtn = document.querySelector("[data-sound-toggle]");
  const syncSoundBtn = () => {
    if (soundBtn) soundBtn.setAttribute("aria-pressed", String(soundOn));
  };
  syncSoundBtn();
  soundBtn?.addEventListener("click", () => {
    soundOn = !soundOn;
    localStorage.setItem("kc-sound", soundOn ? "1" : "0");
    syncSoundBtn();
    playClick();
  });

  let audioCtx;
  function playClick() {
    if (!soundOn || reduceMotion) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = "sine";
      o.frequency.value = 640;
      g.gain.value = 0.03;
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08);
      o.stop(audioCtx.currentTime + 0.09);
    } catch (_) {
      /* ignore */
    }
  }

  /* ---------- Boot sequence ---------- */
  const boot = document.querySelector("[data-boot]");
  if (boot && !sessionStorage.getItem("kc-booted") && !reduceMotion) {
    boot.hidden = false;
    document.body.classList.add("is-booting");
    const lines = boot.querySelectorAll("[data-boot-line]");
    lines.forEach((line, i) => {
      setTimeout(() => line.classList.add("is-on"), 180 + i * 220);
    });
    setTimeout(() => {
      boot.classList.add("is-done");
      document.body.classList.remove("is-booting");
      sessionStorage.setItem("kc-booted", "1");
      setTimeout(() => {
        boot.hidden = true;
      }, 400);
    }, 1600);
  } else if (boot) {
    boot.hidden = true;
  }
  boot?.querySelector("[data-boot-skip]")?.addEventListener("click", () => {
    boot.classList.add("is-done");
    document.body.classList.remove("is-booting");
    sessionStorage.setItem("kc-booted", "1");
    boot.hidden = true;
  });

  /* ---------- Command palette ---------- */
  const palette = document.querySelector("[data-palette]");
  const paletteInput = document.querySelector("[data-palette-input]");
  const paletteList = document.querySelector("[data-palette-list]");
  const commands = [
    { label: "Go to Experience", href: "#experience", keys: "experience role job" },
    { label: "Go to Selected work", href: "#work", keys: "work projects case" },
    { label: "Go to Interactive labs", href: "#labs", keys: "labs demo interactive" },
    { label: "Go to Systems", href: "#systems", keys: "systems operated" },
    { label: "Go to Skills", href: "#skills", keys: "skills radar" },
    { label: "Go to GitHub live", href: "#github-live", keys: "github repos" },
    { label: "Go to Academics", href: "#education", keys: "education research monash" },
    { label: "Go to Contact", href: "#contact", keys: "contact email" },
    { label: "Download CV", href: "./assets/cv/Khushi_Choubey_CV.pdf", keys: "cv resume pdf", external: true },
    { label: "Open LinkedIn", href: "https://www.linkedin.com/in/khushi-rajendra-choubey-b70469197/", keys: "linkedin", external: true },
    { label: "Open GitHub profile", href: "https://github.com/KhushiChoubey26", keys: "github profile", external: true },
    { label: "Toggle theme", action: "theme", keys: "dark light theme" },
    { label: "Toggle UI sound", action: "sound", keys: "sound click" },
  ];

  const openPalette = () => {
    if (!palette) return;
    palette.hidden = false;
    renderPalette("");
    paletteInput?.focus();
    playClick();
  };
  const closePalette = () => {
    if (!palette) return;
    palette.hidden = true;
    if (paletteInput) paletteInput.value = "";
  };

  const renderPalette = (q) => {
    if (!paletteList) return;
    const query = q.trim().toLowerCase();
    const items = commands.filter((c) => {
      if (!query) return true;
      return `${c.label} ${c.keys}`.toLowerCase().includes(query);
    });
    paletteList.innerHTML = items
      .map(
        (c, i) =>
          `<button type="button" class="palette-item${i === 0 ? " is-active" : ""}" data-i="${i}" data-href="${c.href || ""}" data-action="${c.action || ""}" data-external="${c.external ? "1" : "0"}">${c.label}</button>`
      )
      .join("");
  };

  const runPaletteItem = (btn) => {
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === "theme") themeBtn?.click();
    else if (action === "sound") soundBtn?.click();
    else if (btn.dataset.href) {
      if (btn.dataset.external === "1") window.open(btn.dataset.href, "_blank", "noopener,noreferrer");
      else document.querySelector(btn.dataset.href)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
    closePalette();
    playClick();
  };

  document.querySelector("[data-palette-open]")?.addEventListener("click", openPalette);
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (palette?.hidden === false) closePalette();
      else openPalette();
    }
    if (e.key === "Escape") closePalette();
  });
  palette?.addEventListener("click", (e) => {
    if (e.target === palette) closePalette();
  });
  paletteInput?.addEventListener("input", () => renderPalette(paletteInput.value));
  paletteInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runPaletteItem(paletteList?.querySelector(".palette-item.is-active, .palette-item"));
    }
  });
  paletteList?.addEventListener("click", (e) => {
    const btn = e.target.closest(".palette-item");
    runPaletteItem(btn);
  });

  /* ---------- Lab notebook tabs ---------- */
  document.querySelectorAll("[data-lab-tabs]").forEach((tabs) => {
    const rootEl = tabs.closest(".project-panel, .lab-shell") || tabs.parentElement;
    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab]");
      if (!btn || !rootEl) return;
      const id = btn.dataset.tab;
      tabs.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("is-active", b === btn));
      rootEl.querySelectorAll("[data-pane]").forEach((pane) => {
        pane.classList.toggle("is-active", pane.dataset.pane === id);
      });
      playClick();
    });
  });

  /* ---------- Stack constellation filter ---------- */
  document.querySelectorAll("[data-stack-chip]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.stackChip;
      const active = chip.classList.toggle("is-active");
      document.querySelectorAll("[data-stack-chip]").forEach((c) => {
        if (c !== chip) c.classList.remove("is-active");
      });
      document.querySelectorAll("[data-skills], [data-stack]").forEach((el) => {
        if (!active) {
          el.classList.remove("is-dimmed");
          return;
        }
        const hay = `${el.dataset.skills || ""} ${el.dataset.stack || ""}`.toLowerCase();
        el.classList.toggle("is-dimmed", !hay.includes(key.toLowerCase()));
      });
      playClick();
    });
  });

  /* ---------- Card tilt ---------- */
  if (canHover && !reduceMotion) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 5}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---------- Interactive labs ---------- */
  const w1 = document.querySelector("[data-demo-w1]");
  const jsd = document.querySelector("[data-demo-jsd]");
  const fidelityOut = document.querySelector("[data-demo-fidelity]");
  const fidelityBar = document.querySelector("[data-demo-fidelity-bar]");
  const updateFidelity = () => {
    if (!w1 || !jsd || !fidelityOut) return;
    const w = Number(w1.value);
    const j = Number(jsd.value);
    const score = Math.max(0, Math.min(100, Math.round(100 - w * 35 - j * 55)));
    fidelityOut.textContent = `${score}/100`;
    if (fidelityBar) fidelityBar.style.width = `${score}%`;
    fidelityOut.dataset.level = score >= 75 ? "pass" : score >= 50 ? "warn" : "fail";
  };
  w1?.addEventListener("input", updateFidelity);
  jsd?.addEventListener("input", updateFidelity);
  updateFidelity();

  const ragAcc = document.querySelector("[data-demo-acc]");
  const ragLat = document.querySelector("[data-demo-lat]");
  const ragOut = document.querySelector("[data-demo-rag-out]");
  const updateRag = () => {
    if (!ragAcc || !ragLat || !ragOut) return;
    const acc = Number(ragAcc.value);
    const lat = Number(ragLat.value);
    const utility = Math.round(acc * 0.7 + Math.max(0, 100 - lat) * 0.3);
    ragOut.textContent = `utility ${utility} · accuracy ${acc}% · p95 ${lat}ms`;
  };
  ragAcc?.addEventListener("input", updateRag);
  ragLat?.addEventListener("input", updateRag);
  updateRag();

  /* ---------- Scroll-scrub AAIE story ---------- */
  const scrub = document.querySelector("[data-scrub]");
  const scrubSteps = document.querySelectorAll("[data-scrub-step]");
  const scrubFill = document.querySelector("[data-scrub-fill]");
  if (scrub && scrubSteps.length && !reduceMotion) {
    const onScroll = () => {
      const rect = scrub.getBoundingClientRect();
      const view = window.innerHeight;
      const start = view * 0.75;
      const end = -rect.height + view * 0.25;
      const t = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      if (scrubFill) scrubFill.style.width = `${t * 100}%`;
      const idx = Math.min(scrubSteps.length - 1, Math.floor(t * scrubSteps.length));
      scrubSteps.forEach((s, i) => s.classList.toggle("is-active", i === idx));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- GitHub live ---------- */
  const ghRoot = document.querySelector("[data-github-live]");
  if (ghRoot) {
    fetch("https://api.github.com/users/KhushiChoubey26/repos?sort=updated&per_page=6")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((repos) => {
        const publicRepos = repos.filter((r) => !r.fork).slice(0, 6);
        ghRoot.innerHTML = publicRepos
          .map(
            (r) => `<a class="gh-card" href="${r.html_url}" target="_blank" rel="noopener noreferrer">
              <strong>${r.name}</strong>
              <span>${r.description ? r.description.slice(0, 90) : "No description"}</span>
              <em>${r.language || "code"} · ★ ${r.stargazers_count}</em>
            </a>`
          )
          .join("");
      })
      .catch(() => {
        ghRoot.innerHTML = `<p class="gh-fallback">Couldn’t load live repos. <a href="https://github.com/KhushiChoubey26" target="_blank" rel="noopener noreferrer">Open GitHub →</a></p>`;
      });
  }

  /* ---------- Monash research modal ---------- */
  const monashModal = document.querySelector("[data-monash-modal]");
  document.querySelectorAll("[data-monash-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!monashModal) return;
      monashModal.hidden = false;
      playClick();
    });
  });
  monashModal?.querySelector("[data-monash-close]")?.addEventListener("click", () => {
    monashModal.hidden = true;
  });
  monashModal?.addEventListener("click", (e) => {
    if (e.target === monashModal) monashModal.hidden = true;
  });

  /* Click sound on expands */
  document.querySelectorAll(".project-trigger, .timeline-trigger, .chip").forEach((el) => {
    el.addEventListener("click", () => playClick());
  });
})();
