/*
 * Madar Atmosphere — a local, procedural math constellation for the whole learning space.
 * It uses no remote assets, respects reduced motion, and stays behind the real interface.
 */
(() => {
  "use strict";

  const root = document.documentElement;
  const main = document.querySelector(".main-area");
  const viewRoot = document.getElementById("view-root");
  const toggle = document.getElementById("atmosphere-toggle");
  if (!main || !toggle || !viewRoot) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;

  canvas.className = "math-atmosphere";
  canvas.setAttribute("aria-hidden", "true");
  canvas.setAttribute("role", "presentation");
  main.insertBefore(canvas, main.firstChild);

  const state = {
    width: 0,
    height: 0,
    pixelRatio: 1,
    frame: 0,
    lastFrame: 0,
    time: 0,
    running: true,
    userPaused: false,
    visible: true,
    pointer: { x: -1000, y: -1000, active: false },
    particles: [],
    ripples: [],
    accent: "#7556e8",
    secondary: "#47b99a",
    observer: null,
    resizeObserver: null,
    revealObserver: null,
    viewObserver: null,
  };

  const symbols = ["π", "√", "∑", "∞", "△", "x²", "θ", "½", "∠", "∫", "∴", "≋"];
  const storageKey = "madar.atmosphere.paused.v1";
  const storedPause = (() => {
    try {
      return localStorage.getItem(storageKey) === "true";
    } catch (_) {
      return false;
    }
  })();

  function initScrollReveal(scope = viewRoot) {
    const revealTargets = scope.querySelectorAll(
      ".stat-card, .generic-card, .prob-stat, .panel, .teacher-panel, .mission-panel, .geometry-side-card, .geometry-board-panel, .question-workspace, .question-builder-panel, .question-stats-panel, .achievement-card, .topic-visual-card",
    );
    revealTargets.forEach((element, index) => {
      if (element.hasAttribute("data-reveal-ready")) return;
      element.setAttribute("data-reveal-ready", "");
      element.style.setProperty("--reveal-delay", `${(index % 5) * 48}ms`);
      if (reduceMotion.matches || !state.revealObserver) {
        element.classList.add("is-revealed");
      } else {
        element.classList.add("reveal-pending");
        state.revealObserver.observe(element);
      }
    });
  }

  function readTheme() {
    const styles = getComputedStyle(root);
    state.accent = styles.getPropertyValue("--theme-accent").trim() || "#7556e8";
    state.secondary = styles.getPropertyValue("--theme-secondary").trim() || "#47b99a";
  }

  function randomBetween(minimum, maximum) {
    return minimum + Math.random() * (maximum - minimum);
  }

  function createParticle(index, total) {
    const angle = (index / total) * Math.PI * 2 + randomBetween(-0.3, 0.3);
    const orbit = randomBetween(0.08, 0.47);
    return {
      x: randomBetween(0, Math.max(1, state.width)),
      y: randomBetween(0, Math.max(1, state.height)),
      anchorX: 0.5 + Math.cos(angle) * orbit,
      anchorY: 0.42 + Math.sin(angle) * orbit * 0.62,
      radius: randomBetween(0.8, 2.3),
      phase: randomBetween(0, Math.PI * 2),
      speed: randomBetween(0.12, 0.42),
      drift: randomBetween(3, 18),
      symbol: index % 9 === 0 ? symbols[Math.floor(Math.random() * symbols.length)] : "",
      hue: index % 4 === 0 ? "secondary" : "accent",
    };
  }

  function resize() {
    const bounds = main.getBoundingClientRect();
    const width = Math.max(1, bounds.width);
    const height = Math.max(window.innerHeight, main.scrollHeight, bounds.height);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    if (width === state.width && height === state.height && pixelRatio === state.pixelRatio) return;

    state.width = width;
    state.height = height;
    state.pixelRatio = pixelRatio;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const area = width * height;
    const particleLimit = width < 640 ? 30 : 76;
    const count = Math.max(18, Math.min(particleLimit, Math.round(area / 24000)));
    state.particles = Array.from({ length: count }, (_, index) => createParticle(index, count));
    draw(performance.now(), true);
  }

  function addRipple(x, y) {
    if (state.ripples.length >= 5) state.ripples.shift();
    state.ripples.push({ x, y, born: state.time, strength: 1 });
  }

  function drawGrid(time) {
    const { width, height } = state;
    const horizon = Math.min(height * 0.5, 390);
    const spacing = Math.max(44, Math.min(76, width / 17));
    const phase = (time * 0.005) % spacing;

    context.save();
    context.globalAlpha = 0.14;
    context.lineWidth = 0.65;
    context.strokeStyle = state.accent;
    context.beginPath();
    for (let index = -12; index <= 12; index += 1) {
      const x = width / 2 + index * spacing;
      context.moveTo(width / 2 + (x - width / 2) * 0.06, horizon);
      context.lineTo(x, height + 40);
    }
    for (let row = 0; row < 12; row += 1) {
      const t = row / 11;
      const y = horizon + t * t * (height - horizon + spacing) + phase * t;
      context.moveTo(0, y);
      context.lineTo(width, y);
    }
    context.stroke();
    context.restore();
  }

  function drawNebula(time) {
    const { width, height } = state;
    const pulse = 0.92 + Math.sin(time * 0.00022) * 0.08;
    const glow = context.createRadialGradient(
      width * 0.72,
      height * 0.19,
      0,
      width * 0.72,
      height * 0.19,
      Math.max(120, width * 0.48 * pulse),
    );
    glow.addColorStop(0, `${state.accent}12`);
    glow.addColorStop(0.5, `${state.secondary}08`);
    glow.addColorStop(1, `${state.accent}00`);
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
  }

  function particlePosition(particle, time) {
    const wobble = reduceMotion.matches ? 0 : time * particle.speed + particle.phase;
    const pointerPull = state.pointer.active && !reduceMotion.matches ? 0.035 : 0;
    const targetX = particle.anchorX * state.width + Math.cos(wobble) * particle.drift;
    const targetY =
      particle.anchorY * state.height + Math.sin(wobble * 0.83) * particle.drift * 0.72;
    const pointerX = state.pointer.x - targetX;
    const pointerY = state.pointer.y - targetY;
    const distance = Math.hypot(pointerX, pointerY) || 1;
    const repel = Math.max(0, 1 - distance / 190) * pointerPull;
    return {
      x: targetX - (pointerX / distance) * repel * state.width,
      y: targetY - (pointerY / distance) * repel * state.height,
    };
  }

  function drawParticles(time) {
    const points = state.particles.map((particle) => ({
      particle,
      ...particlePosition(particle, time),
    }));

    context.save();
    for (let first = 0; first < points.length; first += 1) {
      for (let second = first + 1; second < points.length; second += 1) {
        const a = points[first];
        const b = points[second];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        const threshold = Math.min(150, state.width * 0.15);
        if (distance > threshold) continue;
        const alpha = (1 - distance / threshold) * 0.15;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.strokeStyle = state.accent;
        context.globalAlpha = alpha;
        context.lineWidth = 0.55;
        context.stroke();
      }
    }

    points.forEach(({ particle, x, y }) => {
      const twinkle = reduceMotion.matches
        ? 0.8
        : 0.55 + Math.sin(time * 0.001 + particle.phase) * 0.24;
      const color = particle.hue === "secondary" ? state.secondary : state.accent;
      context.globalAlpha = twinkle;
      context.fillStyle = color;
      context.shadowColor = color;
      context.shadowBlur = particle.radius * 5;
      context.beginPath();
      context.arc(x, y, particle.radius, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;

      if (particle.symbol && state.width > 640) {
        context.globalAlpha = twinkle * 0.26;
        context.font = "14px Tahoma, sans-serif";
        context.fillText(particle.symbol, x + 8, y - 7);
      }
    });
    context.restore();
  }

  function drawOrbits(time) {
    const centerX = state.width * 0.72;
    const centerY = state.height * 0.23;
    const orbitTime = reduceMotion.matches ? 0 : time * 0.000045;
    const radii = [0.105, 0.17, 0.24];

    context.save();
    radii.forEach((ratio, index) => {
      const radiusX = Math.min(state.width * ratio, 250 + index * 68);
      const radiusY = radiusX * (0.29 + index * 0.035);
      context.beginPath();
      context.ellipse(centerX, centerY, radiusX, radiusY, -0.18, 0, Math.PI * 2);
      context.strokeStyle = index === 1 ? state.secondary : state.accent;
      context.globalAlpha = 0.11 - index * 0.018;
      context.lineWidth = index === 0 ? 1.1 : 0.7;
      context.stroke();

      const angle = orbitTime * (index % 2 ? -1 : 1) + index * 1.95;
      const x = centerX + Math.cos(angle) * radiusX;
      const y = centerY + Math.sin(angle) * radiusY;
      context.globalAlpha = 0.56;
      context.fillStyle = index === 1 ? state.secondary : state.accent;
      context.beginPath();
      context.arc(x, y, index === 0 ? 3 : 2, 0, Math.PI * 2);
      context.fill();
    });
    context.restore();
  }

  function drawRipples(time) {
    context.save();
    state.ripples = state.ripples.filter((ripple) => time - ripple.born < 1400);
    state.ripples.forEach((ripple) => {
      const progress = Math.min(1, (time - ripple.born) / 1400);
      const radius = 8 + progress * 120;
      context.beginPath();
      context.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
      context.strokeStyle = progress < 0.5 ? state.secondary : state.accent;
      context.globalAlpha = (1 - progress) * 0.45;
      context.lineWidth = 1.4 - progress * 0.7;
      context.stroke();
      context.beginPath();
      context.arc(ripple.x, ripple.y, radius * 0.66, 0, Math.PI * 2);
      context.globalAlpha = (1 - progress) * 0.16;
      context.stroke();
    });
    context.restore();
  }

  function draw(time, force = false) {
    if (!state.visible || (!state.running && !force)) return;
    if (!force && time - state.lastFrame < 34) {
      state.frame = requestAnimationFrame(draw);
      return;
    }
    state.lastFrame = time;
    state.time = time;
    context.clearRect(0, 0, state.width, state.height);
    drawNebula(time);
    drawGrid(time);
    drawOrbits(time);
    drawParticles(time);
    drawRipples(time);
    if (state.running && state.visible) state.frame = requestAnimationFrame(draw);
  }

  function setPaused(paused, persist = false) {
    state.userPaused = paused;
    const effectivelyPaused = paused || reduceMotion.matches;
    state.running = !effectivelyPaused && state.visible;
    root.classList.toggle("atmosphere-paused", effectivelyPaused);
    toggle.setAttribute("aria-pressed", String(!effectivelyPaused));
    toggle.setAttribute(
      "aria-label",
      effectivelyPaused ? "روشن‌کردن فضای گرافیکی متحرک" : "خاموش‌کردن فضای گرافیکی متحرک",
    );
    toggle.querySelector(".atmosphere-toggle-label").textContent = effectivelyPaused
      ? "فضای آرام"
      : "فضای زنده";
    if (persist) {
      try {
        localStorage.setItem(storageKey, String(paused));
      } catch (_) {
        /* The visual control remains available for this page session. */
      }
    }
    if (state.frame) cancelAnimationFrame(state.frame);
    state.frame = 0;
    draw(performance.now(), true);
  }

  toggle.addEventListener("click", () => {
    const paused = toggle.getAttribute("aria-pressed") === "true";
    setPaused(paused, true);
  });

  main.addEventListener(
    "pointermove",
    (event) => {
      if (!finePointer.matches || !state.running) return;
      const bounds = main.getBoundingClientRect();
      state.pointer.x = event.clientX - bounds.left;
      state.pointer.y = event.clientY - bounds.top + main.scrollTop;
      state.pointer.active = true;
    },
    { passive: true },
  );
  main.addEventListener("pointerleave", () => {
    state.pointer.active = false;
  });
  main.addEventListener(
    "click",
    (event) => {
      if (event.target.closest("button, a, input, select, textarea, dialog")) return;
      const bounds = main.getBoundingClientRect();
      addRipple(event.clientX - bounds.left, event.clientY - bounds.top + main.scrollTop);
    },
    { passive: true },
  );

  document.addEventListener("visibilitychange", () => {
    state.visible = document.visibilityState === "visible";
    if (state.frame) cancelAnimationFrame(state.frame);
    state.frame = 0;
    if (state.running && state.visible) state.frame = requestAnimationFrame(draw);
  });

  reduceMotion.addEventListener?.("change", () => {
    toggle.disabled = reduceMotion.matches;
    setPaused(state.userPaused, false);
  });

  if ("IntersectionObserver" in window) {
    state.revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          entry.target.classList.remove("reveal-pending");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.06 },
    );
  }
  initScrollReveal();
  state.viewObserver = new MutationObserver(() => initScrollReveal());
  state.viewObserver.observe(viewRoot, { childList: true, subtree: true });

  state.resizeObserver = new ResizeObserver(resize);
  state.resizeObserver.observe(main);
  window.addEventListener("resize", resize, { passive: true });
  state.observer = new MutationObserver(() => {
    readTheme();
    resize();
  });
  state.observer.observe(root, {
    attributes: true,
    attributeFilter: ["data-visual-theme", "style"],
  });

  // Screen readers and users who turn off motion get a still, complete illustration.
  readTheme();
  resize();
  toggle.disabled = reduceMotion.matches;
  setPaused(storedPause, false);
})();
