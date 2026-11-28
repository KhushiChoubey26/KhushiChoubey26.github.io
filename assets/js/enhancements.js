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
  });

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
    { label: "Go to Skills", href: "#skills", keys: "skills radar" },
    { label: "Go to Academics", href: "#education", keys: "education research monash" },
    { label: "Go to Contact", href: "#contact", keys: "contact email" },
    { label: "Download CV", href: "./assets/cv/Khushi_Choubey_CV.pdf", keys: "cv resume pdf", external: true },
    { label: "Open LinkedIn", href: "https://www.linkedin.com/in/khushi-rajendra-choubey-b70469197/", keys: "linkedin", external: true },
    { label: "Open GitHub profile", href: "https://github.com/KhushiChoubey26", keys: "github profile", external: true },
    { label: "Toggle theme", action: "theme", keys: "dark light theme" },
  ];

  const openPalette = () => {
    if (!palette) return;
    palette.hidden = false;
    renderPalette("");
    paletteInput?.focus();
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
    else if (btn.dataset.href) {
      if (btn.dataset.external === "1") window.open(btn.dataset.href, "_blank", "noopener,noreferrer");
      else document.querySelector(btn.dataset.href)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
    closePalette();
  };

  document.querySelector("[data-palette-open]")?.addEventListener("click", openPalette);
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (palette?.hidden === false) closePalette();
      else openPalette();
    }
    if (e.key === "Escape") {
      closePalette();
      const monash = document.querySelector("[data-monash-modal]");
      if (monash && !monash.hidden) monash.hidden = true;
    }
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

  /* ---------- Monash research modal ---------- */
  const monashModal = document.querySelector("[data-monash-modal]");
  document.querySelectorAll("[data-monash-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!monashModal) return;
      monashModal.hidden = false;
    });
  });
  monashModal?.querySelector("[data-monash-close]")?.addEventListener("click", () => {
    monashModal.hidden = true;
  });
  monashModal?.addEventListener("click", (e) => {
    if (e.target === monashModal) monashModal.hidden = true;
  });
})();
