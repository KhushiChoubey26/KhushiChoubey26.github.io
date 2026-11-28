(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Live clock */
  const clock = document.querySelector("[data-clock]");
  const tickClock = () => {
    if (!clock) return;
    const now = new Date();
    clock.textContent = now.toLocaleTimeString("en-AU", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }) + " AEST";
  };
  tickClock();
  setInterval(tickClock, 1000);

  /* Latency flicker in terminal */
  const latency = document.querySelector("[data-latency]");
  if (latency && !reduceMotion) {
    setInterval(() => {
      latency.textContent = String(8 + Math.floor(Math.random() * 18));
    }, 1800);
  }

  /* Typed hero line */
  const typedEl = document.querySelector("[data-typed]");
  const phrases = [
    "shipping explainable ML pipelines",
    "building agentic RAG evaluation harnesses",
    "orchestrating Azure / GCP ELT systems",
    "instrumenting SHAP-backed model diagnostics",
  ];
  if (typedEl) {
    let pi = 0;
    let ci = 0;
    let deleting = false;

    const typeStep = () => {
      const phrase = phrases[pi];
      if (!deleting) {
        ci += 1;
        typedEl.textContent = phrase.slice(0, ci);
        if (ci === phrase.length) {
          deleting = true;
          setTimeout(typeStep, reduceMotion ? 400 : 1800);
          return;
        }
      } else {
        ci -= 1;
        typedEl.textContent = phrase.slice(0, ci);
        if (ci === 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
        }
      }
      setTimeout(typeStep, deleting ? 28 : reduceMotion ? 12 : 42);
    };
    typeStep();
  }

  /* Network canvas */
  const canvas = document.getElementById("net-canvas");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let nodes = [];
    let mx = -999;
    let my = -999;
    let raf = 0;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(70, Math.floor((w * h) / 22000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        const dx = n.x - mx;
        const dy = n.y - my;
        const dMouse = Math.hypot(dx, dy);
        if (dMouse < 140) {
          n.x += dx * -0.01;
          n.y += dy * -0.01;
        }
      });

      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i];
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(12, 107, 92, ${0.18 * (1 - d / 130)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n) => {
        ctx.fillStyle = "rgba(12, 107, 92, 0.55)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener(
      "pointermove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
      },
      { passive: true }
    );
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else draw();
    });
  }

  /* Scroll progress */
  const progressBar = document.querySelector(".progress-bar");
  const header = document.querySelector(".site-header");

  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (header) header.classList.toggle("is-scrolled", doc.scrollTop > 12);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  const toggle = document.querySelector(".nav-toggle");
  const mobileNav = document.querySelector(".mobile-nav");

  const closeMobile = () => {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  };

  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobile);
    });
  }

  /* Active nav */
  const sections = ["systems", "experience", "work", "labs", "aaie-story", "github-live", "skills", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = document.querySelectorAll(".nav a");

  const setActiveNav = () => {
    const y = window.scrollY + 120;
    let current = "";
    sections.forEach((sec) => {
      if (sec.offsetTop <= y) current = sec.id;
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      link.classList.toggle("is-active", href === `#${current}`);
    });
  };
  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  /* Reveal */
  const reveals = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* Metric counters */
  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    const duration = reduceMotion ? 0 : 1100;
    const start = performance.now();
    const tick = (now) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach(animateCount);
  }

  /* Projects */
  document.querySelectorAll(".project").forEach((project) => {
    const trigger = project.querySelector(".project-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const open = project.classList.contains("is-open");
      document.querySelectorAll(".project.is-open").forEach((other) => {
        if (other !== project) {
          other.classList.remove("is-open");
          other.querySelector(".project-trigger")?.setAttribute("aria-expanded", "false");
        }
      });
      project.classList.toggle("is-open", !open);
      trigger.setAttribute("aria-expanded", String(!open));
    });
  });

  /* Timeline */
  document.querySelectorAll(".timeline-item").forEach((item) => {
    const trigger = item.querySelector(".timeline-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const open = item.classList.contains("is-open");
      item.classList.toggle("is-open", !open);
      trigger.setAttribute("aria-expanded", String(!open));
    });
  });

  /* Skill filters */
  const chips = document.querySelectorAll(".chip");
  const filterables = document.querySelectorAll("[data-skills]");
  const skillBlocks = document.querySelectorAll(".skill-block");

  const applyFilter = (filter) => {
    chips.forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.filter === filter);
    });
    filterables.forEach((el) => {
      const skills = (el.dataset.skills || "").split(/\s+/);
      const match = filter === "all" || skills.includes(filter);
      el.classList.toggle("is-dimmed", !match);
    });
    skillBlocks.forEach((block) => {
      const cluster = block.dataset.cluster;
      if (filter === "all") {
        block.classList.remove("is-dimmed", "is-active");
        return;
      }
      const match = cluster === filter || (filter === "ai" && cluster === "cloud");
      block.classList.toggle("is-active", match);
      block.classList.toggle("is-dimmed", !match);
    });
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => applyFilter(chip.dataset.filter || "all"));
  });

  /* Radar chart */
  const radar = document.querySelector(".radar");
  if (radar) {
    const labels = ["ML", "SQL", "Cloud", "GenAI", "Viz", "Research"];
    const values = [0.92, 0.9, 0.88, 0.82, 0.8, 0.86];
    const cx = 160;
    const cy = 160;
    const R = 110;
    const grid = radar.querySelector(".radar-grid");
    const poly = radar.querySelector(".radar-poly");
    const labelG = radar.querySelector(".radar-labels");

    const point = (i, scale) => {
      const angle = (-Math.PI / 2) + (i / labels.length) * Math.PI * 2;
      return [cx + Math.cos(angle) * R * scale, cy + Math.sin(angle) * R * scale];
    };

    [0.25, 0.5, 0.75, 1].forEach((scale) => {
      const pts = labels.map((_, i) => point(i, scale).join(",")).join(" ");
      const p = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      p.setAttribute("points", pts);
      p.setAttribute("class", "radar-ring");
      grid.appendChild(p);
    });

    labels.forEach((_, i) => {
      const [x2, y2] = point(i, 1);
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", String(cx));
      line.setAttribute("y1", String(cy));
      line.setAttribute("x2", String(x2));
      line.setAttribute("y2", String(y2));
      line.setAttribute("class", "radar-axis");
      grid.appendChild(line);
    });

    const polyPts = values.map((v, i) => point(i, v).join(",")).join(" ");
    poly.setAttribute("points", polyPts);

    labels.forEach((label, i) => {
      const [x, y] = point(i, 1.18);
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", String(x));
      t.setAttribute("y", String(y));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dominant-baseline", "middle");
      t.setAttribute("class", "radar-label");
      t.textContent = label;
      labelG.appendChild(t);
    });
  }

  /* Magnetic buttons */
  if (canHover && !reduceMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* Dual cursor */
  const cursor = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  if (cursor && ring && canHover && !reduceMotion) {
    document.body.classList.add("has-custom-cursor");
    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;

    window.addEventListener(
      "pointermove",
      (e) => {
        x = e.clientX;
        y = e.clientY;
        cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        cursor.classList.add("is-active");
        ring.classList.add("is-active");
      },
      { passive: true }
    );

    const follow = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(follow);
    };
    follow();

    document.querySelectorAll("a, button, .chip, .project-trigger, .timeline-trigger").forEach((el) => {
      el.addEventListener("pointerenter", () => {
        cursor.classList.add("is-hover");
        ring.classList.add("is-hover");
      });
      el.addEventListener("pointerleave", () => {
        cursor.classList.remove("is-hover");
        ring.classList.remove("is-hover");
      });
    });
  }

  /* Vim-ish keyboard jumps */
  let pendingG = false;
  window.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    if (e.key === "g") {
      pendingG = true;
      setTimeout(() => {
        pendingG = false;
      }, 700);
      return;
    }
    if (!pendingG) return;
    const map = { w: "#work", e: "#experience", s: "#skills", c: "#contact", l: "#labs", g: "#github-live", y: "#systems", t: "#top" };
    const target = map[e.key];
    if (target) {
      document.querySelector(target)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      pendingG = false;
    }
  });
})();
