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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && monashModal && !monashModal.hidden) {
      monashModal.hidden = true;
    }
  });
})();
