/* Animaciones GSAP y scroll */

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

let homeCtx = null;
let detailCtx = null;
let detailSwitchTl = null;
let detailSwitchToken = 0;
let detailCleanupCallbacks = [];
let detailAddTimer = null;
let isDetailSwiping = false;
let lowPowerMode = false;

function detectLowPowerMode() {
  if (prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function') return;
  let last = performance.now();
  const deltas = [];
  const sample = (now) => {
    deltas.push(now - last);
    last = now;
    if (deltas.length < 4) {
      window.requestAnimationFrame(sample);
      return;
    }
    deltas.sort((a, b) => a - b);
    const median = deltas[Math.floor(deltas.length / 2)];
    if (median >= 26) {
      lowPowerMode = true;
      document.documentElement.classList.add('is-low-power');
    }
  };
  window.requestAnimationFrame(sample);
}

detectLowPowerMode();

function getGsap() {
  return window.gsap || null;
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia(REDUCED_MOTION_QUERY).matches);
}

function registerPlugins() {
  const gsap = getGsap();
  if (!gsap) return;
  gsap.config({ force3D: true, nullTargetWarn: false });
  if (window.Flip) gsap.registerPlugin(window.Flip);
}

registerPlugins();

/* Cortina inicial de carga */
export function playIntroLoader({ waitFor, onReveal } = {}) {
  const gsap = getGsap();
  const loader = document.getElementById('app-loader');
  if (!loader || !gsap || prefersReducedMotion()) {
    if (loader) loader.hidden = true;
    if (typeof onReveal === 'function') onReveal();
    return;
  }

  let revealed = false;
  const triggerReveal = () => {
    if (revealed) return;
    revealed = true;
    if (typeof onReveal === 'function') onReveal();
  };

  const ctx = gsap.context(() => {
    const paths = gsap.utils.toArray('.app-loader__path', loader);
    paths.forEach((path) => {
      const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 60;
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    });

    const introTl = gsap.timeline();
    introTl
      .from('.app-loader__sprig', { scale: 0.9, opacity: 0, duration: 0.35, ease: 'power2.out' }, 0)
      .to('.app-loader__path', {
        strokeDashoffset: 0,
        duration: 0.56,
        stagger: 0.08,
        ease: 'power2.out',
      }, 0)
      .fromTo(
        ['.app-loader__brand', '.app-loader__sub'],
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.07, ease: 'power3.out' },
        0.12
      )
      .to('.app-loader__fill', { scaleX: 0.85, duration: 0.58, ease: 'power2.out' }, 0.04);

    const minBeat = new Promise((resolve) => introTl.eventCallback('onComplete', resolve));
    const readyGate = Promise.race([
      waitFor || Promise.resolve(),
      new Promise((resolve) => setTimeout(resolve, 550)),
    ]);

    Promise.all([minBeat, readyGate]).then(() => {
      const exitTl = gsap.timeline({
        onComplete: () => {
          loader.hidden = true;
          ctx.revert();
        },
      });

      exitTl
        .to('.app-loader__fill', { scaleX: 1, duration: 0.16, ease: 'power2.out' }, 0)
        .to('.app-loader__inner', { y: -14, opacity: 0, duration: 0.24, ease: 'power2.in' }, 0.08)
        .to(
          loader,
          {
            yPercent: -100,
            duration: 0.54,
            ease: 'power4.inOut',
            onStart: () => setTimeout(triggerReveal, 80),
          },
          0.14
        );
    });
  }, loader);
}

/* Oculta el Home antes de la entrada inicial para evitar parpadeos */
export function prepareHomeEntrance() {
  if (prefersReducedMotion()) return;
  document.querySelector('.app-canvas')?.classList.add('is-home-pending');
}

/* Entrada inicial del Home */
export function playHomeEntrance(options = {}) {
  const opts = typeof options === 'boolean' ? { skipAll: options } : options || {};
  const { skipCurtain = false, skipAll = false, onComplete } = opts;

  const gsap = getGsap();
  const canvas = document.querySelector('.app-canvas');
  if (!gsap || !canvas) {
    onComplete?.();
    return;
  }

  if (homeCtx) {
    homeCtx.revert();
    homeCtx = null;
  }

  const headTargets = [
    '.brand-title',
    '.brand-sub',
    '.brand-script',
    '.hero-cta-pill',
    '.navbar-wa-btn',
    '.collection-title-row',
    '.filter-pill',
  ];
  const cardTargets = ['.combo-promo-card', '#soap-grid .soap-card:nth-child(-n+4)'];

  if (skipAll || prefersReducedMotion()) {
    canvas.classList.remove('is-home-pending');
    gsap.set(
      canvas.querySelectorAll([...headTargets, '.soap-card'].join(', ')),
      { clearProps: 'transform,opacity,visibility' }
    );
    gsap.set(canvas, { clearProps: 'clipPath,opacity,transform' });
    onComplete?.();
    return;
  }

  if (lowPowerMode) {
    canvas.classList.remove('is-home-pending');
    gsap.set(
      canvas.querySelectorAll([...headTargets, '.soap-card'].join(', ')),
      { clearProps: 'transform,opacity,visibility' }
    );
    gsap.fromTo(
      canvas,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.18,
        ease: 'power2.out',
        clearProps: 'opacity,clipPath,transform',
        onComplete: () => onComplete?.(),
      }
    );
    return;
  }

  homeCtx = gsap.context(() => {
    const tl = gsap.timeline({
      onComplete: () => onComplete?.(),
    });

    gsap.set([...headTargets, ...cardTargets], { autoAlpha: 0, y: 18 });
    canvas.classList.remove('is-home-pending');

    if (skipCurtain) {
      gsap.set(canvas, { clearProps: 'clipPath,opacity' });
    } else {
      tl.fromTo(
        canvas,
        { clipPath: 'inset(0% 16% 0% 16% round 28px)', opacity: 0.35 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          opacity: 1,
          duration: 0.9,
          ease: 'power4.inOut',
          clearProps: 'clipPath,opacity',
        }
      );
    }

    const headStart = skipCurtain ? 0 : 0.26;
    const cardsStart = skipCurtain ? 0.14 : 0.42;

    tl.fromTo(
      headTargets,
      { y: 18, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.48,
        stagger: 0.04,
        ease: 'expo.out',
        force3D: true,
        clearProps: 'transform,opacity,visibility',
      },
      headStart
    );

    tl.fromTo(
      cardTargets,
      { y: 20, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.46,
        stagger: 0.04,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,opacity,visibility',
      },
      cardsStart
    );
  });
}

/* Reordenamiento del catálogo al cambiar categoría */
export function animateCatalogFilter(renderFn) {
  const gsap = getGsap();
  const Flip = window.Flip;

  if (!gsap || !Flip || prefersReducedMotion()) {
    renderFn();
    return;
  }

  const state = Flip.getState('#soap-grid .soap-card');
  renderFn();

  Flip.from(state, {
    duration: 0.42,
    ease: 'power2.out',
    stagger: 0.03,
    simple: true,
    onEnter: (elements) =>
      gsap.fromTo(
        elements,
        { opacity: 0, y: 14, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.36,
          stagger: 0.035,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      ),
  });
}

/* Detiene transiciones activas del detalle sin revertir para encadenar swipes rápidos */
function stopDetailAnimationsInPlace() {
  detailSwitchToken += 1;
  isDetailSwiping = false;
  if (detailAddTimer) {
    clearTimeout(detailAddTimer);
    detailAddTimer = null;
  }
  if (detailSwitchTl) {
    detailSwitchTl.kill();
    detailSwitchTl = null;
  }
  while (detailCleanupCallbacks.length) {
    const fn = detailCleanupCallbacks.pop();
    try {
      fn();
    } catch {
      // ignorar errores de limpieza
    }
  }
  if (detailCtx) {
    detailCtx.kill(false);
    detailCtx = null;
  }
}

/* Limpia tweens y listeners de la vista de detalle */
export function cleanupDetailAnimations() {
  detailSwitchToken += 1;
  isDetailSwiping = false;
  if (detailAddTimer) {
    clearTimeout(detailAddTimer);
    detailAddTimer = null;
  }
  if (detailSwitchTl) {
    detailSwitchTl.kill();
    detailSwitchTl = null;
  }
  while (detailCleanupCallbacks.length) {
    const fn = detailCleanupCallbacks.pop();
    try {
      fn();
    } catch {
      // ignorar errores de limpieza
    }
  }
  if (detailCtx) {
    detailCtx.revert();
    detailCtx = null;
  }
  const frameEl = document.getElementById('detail-frame');
  if (frameEl) {
    frameEl.classList.remove('is-detail-switching');
    const gsap = getGsap();
    gsap?.set(
      frameEl.querySelectorAll(
        '#detail-title, #detail-subtitle, .detail-card-desc, .detail-notes, .detail-extra-details, .detail-halo, .detail-word-top, .detail-word-bottom, #detail-soap-wrap'
      ),
      { clearProps: 'transform,opacity,visibility' }
    );
  }
}

/* Oculta el detalle mientras decodifican las fotos */
export function prepareDetailEntrance(frameEl) {
  if (!frameEl || prefersReducedMotion()) return;
  frameEl.classList.add('is-detail-pending');
  const gsap = getGsap();
  gsap?.set(
    frameEl.querySelectorAll(
      '.detail-halo, .detail-word-top, .detail-word-bottom, .detail-soap-wrap, .detail-garnish-layer img, .detail-card, .detail-qty-row, .detail-combo-pill, .detail-cta-wrap'
    ),
    { autoAlpha: 0 }
  );
}

/* Entrada por capas de la vista de detalle */
export function playDetailEntrance(frameEl, { direction = 0 } = {}) {
  if (direction === 0) {
    cleanupDetailAnimations();
  } else {
    stopDetailAnimationsInPlace();
  }

  const gsap = getGsap();
  if (!gsap || !frameEl) {
    frameEl?.classList.remove('is-detail-pending', 'is-detail-switching');
    frameEl?.querySelectorAll('.detail-garnish-layer img').forEach((img) => {
      img.style.opacity = '';
      img.style.visibility = '';
    });
    return;
  }

  if (prefersReducedMotion()) {
    frameEl.classList.remove('is-detail-pending', 'is-detail-switching');
    gsap.set(
      frameEl.querySelectorAll(
        '.detail-halo, .detail-word-top, .detail-word-bottom, .detail-soap-wrap, #detail-soap-photo, .detail-garnish-layer img, #detail-title, #detail-subtitle, .detail-card, .detail-card-desc, .detail-notes, .detail-extra-details, .detail-qty-row, .detail-combo-pill, .detail-cta-wrap'
      ),
      { clearProps: 'transform,opacity,visibility' }
    );
    return;
  }

  let parallaxReady = false;

  detailCtx = gsap.context(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        parallaxReady = true;
      },
    });

    gsap.killTweensOf('#detail-soap-photo');
    gsap.set('#detail-soap-photo', { y: 0, rotation: 0 });

    if (direction === 0) {
      const uiTargets = ['.detail-card', '.detail-qty-row', '.detail-combo-pill', '.detail-cta-wrap'];
      gsap.set(
        ['#detail-title', '#detail-subtitle', '.detail-card-desc', '.detail-notes', '.detail-extra-details'],
        { clearProps: 'transform,opacity,visibility' }
      );
      gsap.set(
        ['.detail-halo', '.detail-word-top', '.detail-word-bottom', '.detail-soap-wrap', '.detail-garnish-layer img', ...uiTargets],
        { autoAlpha: 0 }
      );
      frameEl.classList.remove('is-detail-pending', 'is-detail-switching');

      tl.fromTo(
        '.detail-halo',
        { scale: 0.72, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: 0.52, ease: 'power3.out', force3D: true }
      );

      tl.fromTo(
        '.detail-word-top',
        { y: 26, scale: 0.94, autoAlpha: 0 },
        { y: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: 'power3.out', force3D: true },
        0.1
      );

      tl.fromTo(
        '.detail-word-bottom',
        { y: -26, scale: 0.94, autoAlpha: 0 },
        { y: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: 'power3.out', force3D: true },
        0.1
      );

      tl.fromTo(
        '.detail-soap-wrap',
        { y: 24, scale: 0.9, rotation: -3.5, autoAlpha: 0 },
        { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.56, ease: 'expo.out', force3D: true },
        0.16
      );

      tl.fromTo(
        '.detail-garnish-layer img',
        { y: 18, scale: 0.88, autoAlpha: 0 },
        {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.46,
          stagger: 0.055,
          ease: 'power3.out',
          force3D: true,
        },
        0.24
      );

      tl.fromTo(
        uiTargets,
        { y: 14, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.38,
          stagger: 0.04,
          ease: 'expo.out',
          force3D: true,
          clearProps: 'transform,opacity,visibility',
        },
        0.22
      );
    } else {
      gsap.set('.detail-garnish-layer img', {
        x: direction * 16,
        y: 4,
        scale: 0.95,
        autoAlpha: 0,
      });
      frameEl.classList.remove('is-detail-pending', 'is-detail-switching');

      tl.fromTo(
        '.detail-halo',
        { x: direction * 14, y: 0, scale: 0.9, autoAlpha: 0.55 },
        { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.38, ease: 'power3.out', force3D: true },
        0
      );

      tl.fromTo(
        ['.detail-word-top', '.detail-word-bottom'],
        { x: direction * 28, y: 0, autoAlpha: 0 },
        { x: 0, y: 0, autoAlpha: 1, duration: 0.42, ease: 'expo.out', force3D: true },
        0.02
      );

      tl.fromTo(
        '.detail-soap-wrap',
        { x: direction * 48, y: 0, rotation: direction * 2.5, scale: 0.94, autoAlpha: 0 },
        { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.44, ease: 'expo.out', force3D: true },
        0.05
      );

      tl.fromTo(
        ['#detail-title', '#detail-subtitle', '.detail-card-desc', '.detail-notes', '.detail-extra-details'],
        { x: direction * 14, autoAlpha: 0 },
        {
          x: 0,
          autoAlpha: 1,
          duration: 0.32,
          stagger: 0.015,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity,visibility',
        },
        0.08
      );

      // Los ingredientes aterrizan al final para suavizar el conjunto
      tl.fromTo(
        '.detail-garnish-layer img',
        { x: direction * 16, y: 4, scale: 0.95, autoAlpha: 0 },
        {
          x: 0,
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.42,
          stagger: 0.035,
          ease: 'power3.out',
          force3D: true,
        },
        0.15
      );
    }

    // Parallax sutil con ratón solo en escritorio
    const setWordTopX = gsap.quickTo('.detail-word-top', 'x', { duration: 0.5, ease: 'power3.out' });
    const setWordTopY = gsap.quickTo('.detail-word-top', 'y', { duration: 0.5, ease: 'power3.out' });
    const setWordBotX = gsap.quickTo('.detail-word-bottom', 'x', { duration: 0.5, ease: 'power3.out' });
    const setWordBotY = gsap.quickTo('.detail-word-bottom', 'y', { duration: 0.5, ease: 'power3.out' });
    const setHaloX = gsap.quickTo('.detail-halo', 'x', { duration: 0.5, ease: 'power3.out' });
    const setHaloY = gsap.quickTo('.detail-halo', 'y', { duration: 0.5, ease: 'power3.out' });
    const setSoapX = gsap.quickTo('.detail-soap-wrap', 'x', { duration: 0.5, ease: 'power3.out' });
    const setSoapY = gsap.quickTo('.detail-soap-wrap', 'y', { duration: 0.5, ease: 'power3.out' });
    const garnishMovers = gsap.utils
      .toArray('.detail-garnish-layer img', frameEl)
      .map((img) => ({
        x: gsap.quickTo(img, 'x', { duration: 0.45, ease: 'power3.out' }),
        y: gsap.quickTo(img, 'y', { duration: 0.45, ease: 'power3.out' }),
      }));

    let pendingNx = 0;
    let pendingNy = 0;
    let parallaxRaf = 0;

    function flushParallax() {
      parallaxRaf = 0;
      if (!parallaxReady || isDetailSwiping) return;
      const cx = Math.max(-1, Math.min(1, pendingNx));
      const cy = Math.max(-1, Math.min(1, pendingNy));
      setWordTopX(cx * 6);
      setWordTopY(cy * 4);
      setWordBotX(cx * 6);
      setWordBotY(cy * 4);
      setHaloX(cx * 8);
      setHaloY(cy * 6);
      setSoapX(cx * 12);
      setSoapY(cy * 9);
      garnishMovers.forEach((m) => {
        m.x(cx * 20);
        m.y(cy * 14);
      });
    }

    function applyParallax(nx, ny) {
      if (!parallaxReady || isDetailSwiping) return;
      pendingNx = nx;
      pendingNy = ny;
      if (!parallaxRaf) {
        parallaxRaf = requestAnimationFrame(flushParallax);
      }
    }

    function onPointerMove(e) {
      const rect = frameEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      applyParallax(nx, ny);
    }

    function onPointerLeave() {
      applyParallax(0, 0);
    }

    if (window.matchMedia('(pointer: fine) and (hover: hover)').matches) {
      frameEl.addEventListener('pointermove', onPointerMove, { passive: true });
      frameEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
      detailCleanupCallbacks.push(() => {
        if (parallaxRaf) {
          cancelAnimationFrame(parallaxRaf);
          parallaxRaf = 0;
        }
        frameEl.removeEventListener('pointermove', onPointerMove);
        frameEl.removeEventListener('pointerleave', onPointerLeave);
      });
    }

    if (
      window.DeviceOrientationEvent &&
      typeof window.DeviceOrientationEvent.requestPermission !== 'function'
    ) {
      const onOrientation = (e) => {
        if (typeof e.gamma !== 'number' || typeof e.beta !== 'number') return;
        const nx = e.gamma / 28;
        const ny = (e.beta - 45) / 28;
        applyParallax(nx, ny);
      };
      try {
        window.addEventListener('deviceorientation', onOrientation, { passive: true });
        detailCleanupCallbacks.push(() => {
          window.removeEventListener('deviceorientation', onOrientation);
        });
      } catch {
        // Sensores no disponibles o bloqueados
      }
    }
  }, frameEl);
}

/* Cambio lateral entre jabones en la vista de detalle */
export function animateSoapSwitch(frameEl, direction, applySoapData, onFinished) {
  const gsap = getGsap();
  if (!gsap || !frameEl || prefersReducedMotion()) {
    cleanupDetailAnimations();
    const token = detailSwitchToken;
    Promise.resolve(applySoapData()).then(() => {
      if (token !== detailSwitchToken) return;
      playDetailEntrance(frameEl, { direction: 0 });
      if (typeof onFinished === 'function') onFinished();
    });
    return;
  }

  stopDetailAnimationsInPlace();
  const token = detailSwitchToken;
  const dir = direction >= 0 ? 1 : -1;
  const soapWrap = frameEl.querySelector('#detail-soap-wrap');
  const currentOpacity = soapWrap ? Number(gsap.getProperty(soapWrap, 'opacity')) : 1;
  const exitScale = currentOpacity < 0.08 ? 0.35 : 1;

  detailSwitchTl = gsap.timeline({
    defaults: { ease: 'power2.in', force3D: true },
    onComplete: async () => {
      detailSwitchTl = null;
      frameEl.classList.add('is-detail-switching');
      await applySoapData();
      if (token !== detailSwitchToken) return;
      playDetailEntrance(frameEl, { direction: dir });
      if (typeof onFinished === 'function') onFinished();
    },
  });

  detailSwitchTl
    .to(
      frameEl.querySelectorAll('.detail-garnish-layer img'),
      { x: -dir * 34, scale: 0.94, autoAlpha: 0, duration: 0.13 * exitScale, stagger: 0.01 * exitScale },
      0
    )
    .to(
      soapWrap,
      { x: -dir * 42, rotation: -dir * 2.5, scale: 0.94, autoAlpha: 0, duration: 0.15 * exitScale },
      0.02 * exitScale
    )
    .to(
      frameEl.querySelectorAll('.detail-word-top, .detail-word-bottom'),
      { x: -dir * 20, autoAlpha: 0, duration: 0.14 * exitScale },
      0.02 * exitScale
    )
    .to(
      frameEl.querySelector('.detail-halo'),
      { x: -dir * 10, scale: 0.92, autoAlpha: 0.55, duration: 0.15 * exitScale },
      0.02 * exitScale
    )
    .to(
      frameEl.querySelectorAll(
        '#detail-title, #detail-subtitle, .detail-card-desc, .detail-notes, .detail-extra-details'
      ),
      { x: -dir * 12, autoAlpha: 0, duration: 0.13 * exitScale },
      0.01 * exitScale
    );
}

/* Swipe lateral en la vista de detalle */
export function bindDetailSwipe(heroEl, { onNavigate } = {}) {
  if (!heroEl || typeof onNavigate !== 'function') return;

  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let active = false;
  let swiping = false;
  let lastDx = 0;
  let swipeRaf = 0;

  function renderDragFrame() {
    swipeRaf = 0;
    if (!swiping) return;
    const gsap = getGsap();
    if (!gsap || prefersReducedMotion()) return;
    const dx = lastDx;
    const soapWrap = heroEl.querySelector('#detail-soap-wrap');
    const garnishes = heroEl.querySelectorAll('.detail-garnish-layer img');
    const words = heroEl.querySelectorAll('.detail-word-top, .detail-word-bottom');
    const halo = heroEl.querySelector('.detail-halo');

    if (soapWrap) gsap.set(soapWrap, { x: dx * 0.42, rotation: dx * 0.025, force3D: true });
    if (garnishes.length) gsap.set(garnishes, { x: dx * 0.48, force3D: true });
    if (words.length) gsap.set(words, { x: dx * 0.22, force3D: true });
    if (halo) gsap.set(halo, { x: dx * 0.28, force3D: true });
  }

  heroEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    startX = e.clientX;
    startY = e.clientY;
    startTime = performance.now();
    active = true;
    swiping = false;
    lastDx = 0;
  });

  heroEl.addEventListener(
    'pointermove',
    (e) => {
      if (!active) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!swiping) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          swiping = true;
          isDetailSwiping = true;
        } else if (Math.abs(dy) > 14) {
          active = false;
          return;
        }
      }

      if (swiping) {
        lastDx = dx;
        if (!swipeRaf) swipeRaf = requestAnimationFrame(renderDragFrame);
      }
    },
    { passive: true }
  );

  function finishSwipe() {
    if (!active) return;
    active = false;
    if (swipeRaf) {
      cancelAnimationFrame(swipeRaf);
      swipeRaf = 0;
    }
    if (!swiping) return;
    swiping = false;

    const dt = Math.max(1, performance.now() - startTime);
    const vx = lastDx / dt;

    if (Math.abs(lastDx) >= 48 || (Math.abs(lastDx) >= 24 && Math.abs(vx) > 0.35)) {
      isDetailSwiping = false;
      onNavigate(lastDx < 0 ? 1 : -1);
      return;
    }

    const gsap = getGsap();
    if (!gsap || prefersReducedMotion()) {
      isDetailSwiping = false;
      return;
    }

    const targets = heroEl.querySelectorAll(
      '#detail-soap-wrap, .detail-garnish-layer img, .detail-word-top, .detail-word-bottom, .detail-halo'
    );
    gsap.to(targets, {
      x: 0,
      rotation: 0,
      duration: 0.32,
      ease: 'power3.out',
      force3D: true,
      onComplete: () => {
        isDetailSwiping = false;
      },
    });
  }

  heroEl.addEventListener('pointerup', finishSwipe);
  heroEl.addEventListener('pointercancel', finishSwipe);
}

/* Cambio de molde en detalle */
export function animateMoldChange(frameEl, updateCallback) {
  const gsap = getGsap();
  if (!gsap || !frameEl || prefersReducedMotion()) {
    updateCallback();
    return;
  }

  const soapWrap = frameEl.querySelector('#detail-soap-wrap');
  const pulseTargets = frameEl.querySelectorAll(
    '#detail-cta-price, #detail-weight, #detail-mold-btn'
  );

  if (!soapWrap) {
    updateCallback();
    return;
  }

  gsap.to(soapWrap, {
    scale: 0.85,
    rotation: -6,
    opacity: 0,
    duration: 0.18,
    ease: 'power2.in',
    onComplete: () => {
      updateCallback();
      gsap.fromTo(
        soapWrap,
        { scale: 0.86, rotation: 5, opacity: 0 },
        { scale: 1, rotation: 0, opacity: 1, duration: 0.44, ease: 'back.out(1.4)' }
      );
      gsap.fromTo(
        pulseTargets,
        { scale: 1.14 },
        { scale: 1, duration: 0.34, ease: 'back.out(2)', stagger: 0.03, clearProps: 'transform' }
      );
    },
  });
}

/* Pulso táctil en botones */
export function animateButtonPress(btnEl, fromScale = 0.92) {
  const gsap = getGsap();
  if (!gsap || !btnEl || prefersReducedMotion()) return;

  const keepCenterY = btnEl.classList.contains('detail-nav-arrow');
  const fromVars = keepCenterY ? { scale: fromScale, yPercent: -50 } : { scale: fromScale };
  const toVars = {
    scale: 1,
    duration: 0.38,
    ease: 'elastic.out(1.1, 0.45)',
    overwrite: 'auto',
    clearProps: 'transform',
  };
  if (keepCenterY) toVars.yPercent = -50;

  gsap.fromTo(btnEl, fromVars, toVars);
}

/* Cambio numérico vertical en cantidad */
export function animateQtyOdometer(numEl, nextValue, direction, priceEl) {
  const gsap = getGsap();
  if (!gsap || !numEl || prefersReducedMotion()) {
    if (numEl) numEl.textContent = String(nextValue);
    return;
  }

  const exitY = direction > 0 ? -18 : 18;
  const enterY = direction > 0 ? 20 : -20;

  gsap.killTweensOf(numEl);
  gsap.to(numEl, {
    y: exitY,
    opacity: 0,
    duration: 0.11,
    ease: 'power2.in',
    onComplete: () => {
      numEl.textContent = String(nextValue);
      gsap.fromTo(
        numEl,
        { y: enterY, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.24,
          ease: 'back.out(1.6)',
          clearProps: 'transform,opacity',
        }
      );
    },
  });

  if (priceEl) {
    gsap.fromTo(
      priceEl,
      { scale: 1.09 },
      { scale: 1, duration: 0.28, ease: 'back.out(2)', clearProps: 'transform' }
    );
  }
}

/* Confirmación al agregar desde detalle */
export function animateAddToCart({
  ctaBtn,
  detailCartBtn,
  headerCartBtn,
  floatingCartBtn,
  onDone,
}) {
  const gsap = getGsap();
  if (!gsap || prefersReducedMotion()) {
    if (typeof onDone === 'function') onDone();
    return;
  }

  if (ctaBtn) {
    gsap.fromTo(
      ctaBtn,
      { scale: 0.96 },
      { scale: 1, duration: 0.36, ease: 'back.out(2)', clearProps: 'transform' }
    );
    const sheen = ctaBtn.querySelector('.detail-cta__sheen');
    if (sheen) {
      gsap.fromTo(
        sheen,
        { x: '-110%', opacity: 0.9 },
        { x: '115%', opacity: 0, duration: 0.48, ease: 'power2.out' }
      );
    }
  }

  if (detailCartBtn) {
    gsap.fromTo(
      detailCartBtn,
      { scale: 1.3 },
      { scale: 1, duration: 0.42, ease: 'back.out(2.2)', clearProps: 'transform' }
    );
  }

  if (detailAddTimer) clearTimeout(detailAddTimer);
  detailAddTimer = setTimeout(() => {
    detailAddTimer = null;
    if (typeof onDone === 'function') onDone();
    animateCartBounce(headerCartBtn, floatingCartBtn);
  }, 360);
}

/* Rebote visual de los botones de carrito */
export function animateCartBounce(headerCartBtn, floatingCartBtn) {
  const gsap = getGsap();
  if (!gsap || prefersReducedMotion()) return;

  if (headerCartBtn) {
    gsap.fromTo(
      headerCartBtn,
      { scale: 1.3 },
      { scale: 1, duration: 0.42, ease: 'back.out(2.2)', clearProps: 'transform' }
    );
  }
  if (floatingCartBtn) {
    gsap.fromTo(
      floatingCartBtn,
      { xPercent: -50, scale: 1.04 },
      { xPercent: -50, scale: 1, duration: 0.35, ease: 'back.out(1.8)', clearProps: 'transform' }
    );
  }
}

let homeLenis = null;
let releaseHomePull = null;

/* Scroll suave en escritorio (desactivado en pantallas táctiles para mantener inercia nativa) */
/* Solo mueve .app-canvas para no romper el translateX(-50%) de .floating-cart */
export function initHomeSmoothScroll() {
  const gsap = getGsap();
  const canvas = document.querySelector('.app-canvas');
  if (!window.matchMedia('(pointer: fine) and (hover: hover)').matches) {
    return null;
  }
  if (homeLenis || prefersReducedMotion() || !gsap || typeof window.Lenis !== 'function' || !canvas) {
    return homeLenis;
  }

  homeLenis = new window.Lenis({
    lerp: 0.11,
    smoothWheel: true,
    syncTouch: false,
    syncTouchLerp: 0.085,
    touchInertiaExponent: 1.7,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.35,
    overscroll: false,
    autoRaf: false,
    anchors: true,
  });

  gsap.ticker.add((time) => {
    homeLenis?.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(500, 33);

  let pullAccum = 0;
  let pullOffset = 0;
  let pendingOffset = 0;
  let pullRafId = 0;
  let releaseTimer = 0;
  let isTouchPulling = false;
  let hasActivePull = false;
  let lastEdgeHit = null;

  const isHomeActive = (event) => {
    if (!homeLenis || homeLenis.isStopped || prefersReducedMotion()) return false;
    if (document.body.style.overflow === 'hidden') return false;
    const loader = document.getElementById('app-loader');
    if (loader && !loader.hidden) return false;
    if (event?.target?.closest?.('[data-lenis-prevent]')) return false;
    return true;
  };

  const rubberBand = (distance, maxPull) => {
    const abs = Math.abs(distance);
    if (abs === 0) return 0;
    const sign = distance < 0 ? -1 : 1;
    return sign * ((abs * 0.42 * maxPull) / (abs * 0.42 + maxPull));
  };

  const applyPull = (nextOffset) => {
    hasActivePull = true;
    pendingOffset = nextOffset;
    if (pullRafId) return;
    pullRafId = window.requestAnimationFrame(() => {
      pullRafId = 0;
      pullOffset = pendingOffset;
      gsap.killTweensOf(canvas);
      gsap.set(canvas, { y: pullOffset, force3D: true });
    });
  };

  const releasePull = (immediate = false) => {
    if (releaseTimer) {
      window.clearTimeout(releaseTimer);
      releaseTimer = 0;
    }
    if (pullRafId) {
      window.cancelAnimationFrame(pullRafId);
      pullRafId = 0;
    }
    const wasPulling = hasActivePull;
    const startOffset = pendingOffset || pullOffset;
    hasActivePull = false;
    pullAccum = 0;
    pullOffset = 0;
    pendingOffset = 0;
    isTouchPulling = false;

    if (!wasPulling) return;

    if (immediate || Math.abs(startOffset) <= 0.5) {
      gsap.killTweensOf(canvas);
      gsap.set(canvas, { clearProps: 'transform' });
      return;
    }

    gsap.to(canvas, {
      y: 0,
      duration: 0.56,
      ease: 'elastic.out(0.85, 0.58)',
      force3D: true,
      overwrite: 'auto',
      clearProps: 'transform',
    });
  };

  releaseHomePull = releasePull;

  homeLenis.on('virtual-scroll', ({ deltaY, event }) => {
    if (event?.ctrlKey || !isHomeActive(event) || Math.abs(deltaY) < 0.5) return;

    const atBottom = homeLenis.limit > 0 && homeLenis.scroll >= homeLenis.limit - 1;

    if (pullAccum < 0 && deltaY < 0) {
      releasePull();
      return;
    }

    if (atBottom && deltaY > 0) {
      const isTouch = Boolean(event?.type?.startsWith('touch'));
      pullAccum = Math.max(-240, Math.min(0, pullAccum - deltaY));
      applyPull(rubberBand(pullAccum, isTouch ? 76 : 60));

      if (isTouch) {
        isTouchPulling = true;
      } else {
        if (releaseTimer) window.clearTimeout(releaseTimer);
        releaseTimer = window.setTimeout(() => releasePull(), 110);
      }
    } else if (pullAccum !== 0 || pullOffset !== 0) {
      releasePull();
    }
  });

  const onTouchEnd = () => {
    if (isTouchPulling || Math.abs(pullOffset) > 0.5) {
      releasePull();
    }
  };
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('touchcancel', onTouchEnd, { passive: true });

  homeLenis.on('scroll', ({ scroll, limit, velocity }) => {
    if (scroll < limit - 4) {
      lastEdgeHit = null;
    }
    if (isTouchPulling || Math.abs(pullAccum) >= 1 || !isHomeActive()) return;

    if (limit > 0 && scroll >= limit - 0.5 && velocity > 8 && lastEdgeHit !== 'bottom') {
      lastEdgeHit = 'bottom';
      const peak = -Math.min(16, Math.abs(velocity) * 0.45);
      gsap
        .timeline({ overwrite: 'auto' })
        .to(canvas, { y: peak, duration: 0.14, ease: 'power2.out', force3D: true })
        .to(canvas, { y: 0, duration: 0.48, ease: 'elastic.out(0.85, 0.6)', force3D: true, clearProps: 'transform' });
    }
  });

  return homeLenis;
}

/* Control de bloqueo de scroll cuando hay un modal abierto */
export function setHomeScrollLocked(locked) {
  if (!homeLenis) return;
  if (locked) {
    releaseHomePull?.(true);
    homeLenis.stop();
  } else {
    homeLenis.start();
    homeLenis.resize();
  }
}

/* Actualiza altura scrollable tras filtrar o abrir secciones */
export function resizeHomeScroll() {
  homeLenis?.resize();
}

const overlayTimelines = new WeakMap();
const overlayClosing = new WeakSet();
let interactiveFeedbackBound = false;

function getOverlaySurface(overlayEl, variant) {
  if (!overlayEl) return null;
  if (variant === 'detail') return overlayEl.querySelector('.detail-frame');
  if (variant === 'dna') return overlayEl.querySelector('.dna-frame');
  if (variant === 'dialog') return overlayEl.querySelector('.dialog-box');
  return overlayEl.querySelector('.sheet-shell');
}

function setHomeBackdropDepth(recessed) {
  const gsap = getGsap();
  const canvas = document.querySelector('.app-canvas');
  if (!gsap || !canvas) return;
  if (window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches) return;

  if (prefersReducedMotion()) {
    gsap.set(canvas, { clearProps: 'transform,opacity,transformOrigin' });
    return;
  }

  if (recessed) {
    releaseHomePull?.(true);
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const originY = scrollTop + (window.innerHeight || 800) * 0.5;
    gsap.set(canvas, { transformOrigin: `50% ${originY}px` });
    gsap.to(canvas, {
      scale: 0.978,
      opacity: 0.92,
      duration: 0.38,
      ease: 'power3.out',
      force3D: true,
      overwrite: 'auto',
    });
  } else {
    gsap.to(canvas, {
      scale: 1,
      opacity: 1,
      duration: 0.34,
      ease: 'power3.out',
      force3D: true,
      overwrite: 'auto',
      clearProps: 'transform,opacity,transformOrigin',
    });
  }
}

export function isOverlayClosing(overlayEl) {
  return Boolean(overlayEl && overlayClosing.has(overlayEl));
}

/* Apertura de modales y hojas */
export function animateScreenOpen(
  overlayEl,
  { variant = 'sheet', immediate = false, recessHome = false, staggerSelector = null, onComplete } = {}
) {
  if (!overlayEl) {
    onComplete?.();
    return;
  }

  const prevTl = overlayTimelines.get(overlayEl);
  if (prevTl) {
    prevTl.kill();
    overlayTimelines.delete(overlayEl);
  }
  overlayClosing.delete(overlayEl);

  overlayEl.hidden = false;
  if (recessHome) setHomeBackdropDepth(true);

  const gsap = getGsap();
  const surface = getOverlaySurface(overlayEl, variant);

  if (immediate || !gsap || prefersReducedMotion()) {
    gsap?.set([overlayEl, surface].filter(Boolean), { clearProps: 'transform,opacity' });
    onComplete?.();
    return;
  }

  gsap.killTweensOf([overlayEl, surface].filter(Boolean));
  const tl = gsap.timeline({
    onComplete: () => {
      overlayTimelines.delete(overlayEl);
      onComplete?.();
    },
  });
  overlayTimelines.set(overlayEl, tl);

  const backdropDur = variant === 'dialog' ? 0.2 : variant === 'detail' || variant === 'dna' ? 0.26 : 0.22;
  tl.fromTo(
    overlayEl,
    { opacity: 0 },
    { opacity: 1, duration: backdropDur, ease: 'power2.out', clearProps: 'opacity' },
    0
  );

  if (surface) {
    if (lowPowerMode) {
      tl.fromTo(
        surface,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.2,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
        0.01
      );
      return;
    }

    const enterVars =
      variant === 'detail' || variant === 'dna'
        ? { y: 34, scale: 0.965, opacity: 0 }
        : variant === 'dialog'
          ? { y: 20, scale: 0.96, opacity: 0 }
          : { y: 40, opacity: 0 };
    const toDur = variant === 'detail' || variant === 'dna' ? 0.38 : 0.26;
    const toEase = variant === 'detail' || variant === 'dna' ? 'expo.out' : 'power2.out';

    tl.fromTo(
      surface,
      enterVars,
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: toDur,
        ease: toEase,
        force3D: true,
        clearProps: 'transform,opacity',
      },
      0.02
    );
  }

  if (staggerSelector && !lowPowerMode) {
    const items = Array.from(overlayEl.querySelectorAll(staggerSelector)).slice(0, 12);
    if (items.length) {
      const itemY = variant === 'dialog' ? 8 : 10;
      const itemStagger = variant === 'dialog' ? 0.022 : 0.03;
      const itemDur = variant === 'dialog' ? 0.22 : 0.28;
      tl.fromTo(
        items,
        { y: itemY, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: itemDur,
          stagger: itemStagger,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity,visibility',
        },
        0.06
      );
    }
  }
}

/* Cierre de modales y hojas */
export function animateScreenClose(
  overlayEl,
  { variant = 'sheet', immediate = false, restoreHome = false, durationScale = 1, onComplete } = {}
) {
  if (!overlayEl || overlayEl.hidden || overlayClosing.has(overlayEl)) {
    if (immediate && overlayEl) {
      overlayEl.hidden = true;
      const gsap = getGsap();
      const surface = getOverlaySurface(overlayEl, variant);
      gsap?.set([overlayEl, surface].filter(Boolean), { clearProps: 'transform,opacity' });
      if (restoreHome) setHomeBackdropDepth(false);
      onComplete?.();
    }
    return;
  }

  const prevTl = overlayTimelines.get(overlayEl);
  if (prevTl) {
    prevTl.kill();
    overlayTimelines.delete(overlayEl);
  }

  const gsap = getGsap();
  const surface = getOverlaySurface(overlayEl, variant);

  if (immediate || !gsap || prefersReducedMotion()) {
    overlayEl.hidden = true;
    gsap?.set([overlayEl, surface].filter(Boolean), { clearProps: 'transform,opacity' });
    if (restoreHome) setHomeBackdropDepth(false);
    onComplete?.();
    return;
  }

  overlayClosing.add(overlayEl);
  if (restoreHome) setHomeBackdropDepth(false);

  const tl = gsap.timeline({
    onComplete: () => {
      overlayClosing.delete(overlayEl);
      overlayTimelines.delete(overlayEl);
      overlayEl.hidden = true;
      gsap.set([overlayEl, surface].filter(Boolean), { clearProps: 'transform,opacity' });
      onComplete?.();
    },
  });
  overlayTimelines.set(overlayEl, tl);

  if (surface) {
    const exitVars =
      variant === 'detail' || variant === 'dna'
        ? { y: 30, scale: 0.96, opacity: 0, duration: 0.26 * durationScale, ease: 'power3.in' }
        : variant === 'dialog'
          ? { y: 16, scale: 0.96, opacity: 0, duration: 0.2 * durationScale, ease: 'power2.out' }
          : { y: 36, opacity: 0, duration: 0.24 * durationScale, ease: 'power2.out' };
    tl.to(surface, { ...exitVars, force3D: true }, 0);
  }

  const backdropOutDur =
    (variant === 'dialog' ? 0.18 : variant === 'detail' || variant === 'dna' ? 0.24 : 0.22) * durationScale;
  tl.to(
    overlayEl,
    { opacity: 0, duration: backdropOutDur, ease: 'power2.in' },
    0.02
  );
}

/* Rebote breve al actualizar tarjetas o totales */
export function animateElementPop(targetEl) {
  const gsap = getGsap();
  if (!gsap || !targetEl || prefersReducedMotion()) return;

  gsap.fromTo(
    targetEl,
    { scale: 0.9 },
    { scale: 1, duration: 0.34, ease: 'back.out(2.4)', overwrite: 'auto', clearProps: 'transform' }
  );
}

/* Respuesta táctil global en controles interactivos */
export function initInteractiveFeedback() {
  if (interactiveFeedbackBound) return;
  interactiveFeedbackBound = true;

  const selector = [
    '.hero-cta-pill',
    '.filter-pill',
    '.combo-promo-cta',
    '.combo-size-card',
    '.combo-mold-pill',
    '.detail-mold-btn',
    '.detail-combo-pill',
    '.cart-edit-btn',
    '.mold-row',
    '.aroma-row',
    '.close-circle',
    '.combo-back',
    '.cart-close-btn',
    '.detail-back-btn',
    '.footer-nav-link',
    '.footer-social-btn',
  ].join(', ');

  document.addEventListener('click', (e) => {
    if (lowPowerMode) return;
    const btn = e.target.closest(selector);
    if (!btn || !btn.isConnected) return;
    animateButtonPress(btn, 0.94);
  });
}

/* Controlador de las 3 fases del escenario ADN (base -> activo -> nutrición) */
export function createDnaCutController(frameEl, { onPhaseChange } = {}) {
  const gsap = getGsap();
  let actionTl = null;
  let currentPhase = 'base';

  const normalizePhase = (phase) =>
    phase === 'active' || phase === 'nutrition' ? phase : 'base';

  const getNodes = () => ({
    lightBeam: frameEl?.querySelector('#dna-light-beam'),
    spotlight: frameEl?.querySelector('#dna-spotlight'),
    soapLayer: frameEl?.querySelector('#dna-soap-layer'),
    intactImg: frameEl?.querySelector('#dna-intact-img'),
    cutImg: frameEl?.querySelector('#dna-cut-img'),
    splitFallback: frameEl?.querySelector('#dna-split-fallback'),
    splitLeft: frameEl?.querySelector('.dna-split-half--left'),
    splitRight: frameEl?.querySelector('.dna-split-half--right'),
    ingredientsLayer: frameEl?.querySelector('#dna-ingredients-layer'),
    nutritionLayer: frameEl?.querySelector('#dna-nutrition-layer'),
    slashBlade: frameEl?.querySelector('#dna-slash-blade'),
    slashFlash: frameEl?.querySelector('#dna-slash-flash'),
  });

  const killActionTl = () => {
    if (actionTl) {
      actionTl.kill();
      actionTl = null;
    }
  };

  const applyImmediatePhase = (nextPhase) => {
    if (!gsap || !frameEl) return;
    killActionTl();
    const {
      lightBeam,
      spotlight,
      soapLayer,
      intactImg,
      cutImg,
      splitFallback,
      splitLeft,
      splitRight,
      ingredientsLayer,
      nutritionLayer,
      slashBlade,
      slashFlash,
    } = getNodes();
    const hasDedicatedCut = frameEl.dataset.dnaDedicatedCut === 'true';

    if (soapLayer) gsap.killTweensOf(soapLayer, 'x,scale,rotationY,opacity,visibility');
    if (ingredientsLayer) gsap.killTweensOf(ingredientsLayer, 'x,scale,rotation,opacity,visibility');
    if (nutritionLayer) gsap.killTweensOf(nutritionLayer, 'x,scale,rotation,opacity,visibility');
    gsap.killTweensOf(
      [intactImg, cutImg, splitFallback, splitLeft, splitRight, lightBeam, spotlight, slashBlade, slashFlash].filter(Boolean)
    );

    if (soapLayer) gsap.set(soapLayer, { x: 0, scale: 1, rotationY: 0, opacity: 1, visibility: 'visible' });
    if (slashBlade) gsap.set(slashBlade, { x: 0, y: 0, scaleX: 0.25, rotation: -28, autoAlpha: 0 });
    if (slashFlash) gsap.set(slashFlash, { scale: 0.5, autoAlpha: 0 });

    if (nextPhase === 'base') {
      if (intactImg) gsap.set(intactImg, { scale: 1, rotation: 0, autoAlpha: 1 });
      if (cutImg) gsap.set(cutImg, { scale: 0.94, rotation: 0, autoAlpha: 0 });
      if (splitFallback) gsap.set(splitFallback, { autoAlpha: 0 });
      if (splitLeft) gsap.set(splitLeft, { x: 0, rotation: 0 });
      if (splitRight) gsap.set(splitRight, { x: 0, rotation: 0 });
      if (ingredientsLayer) gsap.set(ingredientsLayer, { x: 0, scale: 0.72, rotation: 0, autoAlpha: 0 });
      if (nutritionLayer) gsap.set(nutritionLayer, { x: 0, scale: 0.72, rotation: 0, autoAlpha: 0 });
      if (lightBeam) gsap.set(lightBeam, { scaleX: 1, opacity: 0.85 });
      if (spotlight) gsap.set(spotlight, { scale: 1, opacity: 0.8 });
      return;
    }

    if (intactImg) gsap.set(intactImg, { scale: 0.96, rotation: 0, autoAlpha: 0 });
    if (hasDedicatedCut && cutImg) {
      gsap.set(cutImg, { scale: 1.06, rotation: 0, autoAlpha: 1 });
    } else if (splitFallback && splitLeft && splitRight) {
      gsap.set(splitFallback, { autoAlpha: 1 });
      gsap.set(splitLeft, { x: -24, rotation: -4.2 });
      gsap.set(splitRight, { x: 24, rotation: 4.2 });
    }
    if (lightBeam) gsap.set(lightBeam, { scaleX: 1.1, opacity: 1 });
    if (spotlight) gsap.set(spotlight, { scale: 1.12, opacity: 1 });

    if (nextPhase === 'active') {
      if (ingredientsLayer) gsap.set(ingredientsLayer, { x: 0, scale: 1.12, rotation: 0, autoAlpha: 1 });
      if (nutritionLayer) gsap.set(nutritionLayer, { x: 0, scale: 0.72, rotation: 0, autoAlpha: 0 });
    } else {
      if (ingredientsLayer) gsap.set(ingredientsLayer, { x: 0, scale: 0.78, rotation: 0, autoAlpha: 0 });
      if (nutritionLayer) gsap.set(nutritionLayer, { x: 0, scale: 1.12, rotation: 0, autoAlpha: 1 });
    }
  };

  const setPhase = (nextPhase, { immediate = false } = {}) => {
    if (!gsap || !frameEl) return;
    const targetPhase = normalizePhase(nextPhase);
    if (targetPhase === currentPhase && !immediate) return;

    const prevPhase = currentPhase;
    currentPhase = targetPhase;
    onPhaseChange?.(currentPhase);

    if (immediate || prefersReducedMotion()) {
      applyImmediatePhase(currentPhase);
      return;
    }

    killActionTl();
    const {
      lightBeam,
      spotlight,
      soapLayer,
      intactImg,
      cutImg,
      splitFallback,
      splitLeft,
      splitRight,
      ingredientsLayer,
      nutritionLayer,
      slashBlade,
      slashFlash,
    } = getNodes();
    const hasDedicatedCut = frameEl.dataset.dnaDedicatedCut === 'true';

    const tl = gsap.timeline({
      onComplete: () => {
        if (actionTl === tl) actionTl = null;
      },
    });

    if (soapLayer) {
      tl.to(soapLayer, { scale: 1, duration: 0.16, ease: 'back.out(2)', force3D: true }, 0);
    }

    if (currentPhase === 'base') {
      if (slashBlade) gsap.set(slashBlade, { autoAlpha: 0 });
      if (slashFlash) gsap.set(slashFlash, { autoAlpha: 0 });
      if (ingredientsLayer) {
        tl.to(ingredientsLayer, { scale: 0.72, rotation: 0, autoAlpha: 0, duration: 0.22, ease: 'power2.out', force3D: true }, 0);
      }
      if (nutritionLayer) {
        tl.to(nutritionLayer, { scale: 0.72, rotation: 0, autoAlpha: 0, duration: 0.22, ease: 'power2.out', force3D: true }, 0);
      }
      if (hasDedicatedCut && cutImg) {
        tl.to(cutImg, { scale: 0.94, rotation: 0, autoAlpha: 0, duration: 0.22, ease: 'power2.out', force3D: true }, 0);
      } else if (splitFallback && splitLeft && splitRight) {
        tl.to([splitLeft, splitRight], { x: 0, rotation: 0, duration: 0.22, ease: 'power2.out', force3D: true }, 0)
          .to(splitFallback, { autoAlpha: 0, duration: 0.1, ease: 'none' }, 0.14);
      }
      if (lightBeam) {
        tl.to(lightBeam, { scaleX: 1, opacity: 0.85, duration: 0.24, ease: 'power2.out', force3D: true }, 0);
      }
      if (spotlight) {
        tl.to(spotlight, { scale: 1, opacity: 0.8, duration: 0.24, ease: 'power2.out', force3D: true }, 0);
      }
      if (intactImg) {
        tl.fromTo(
          intactImg,
          { scale: 0.96, rotation: 0, autoAlpha: 0 },
          { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.24, ease: 'power2.out', force3D: true },
          0.04
        );
      }
      actionTl = tl;
      return;
    }

    const activeBurstLayer = currentPhase === 'active' ? ingredientsLayer : nutritionLayer;
    const prevOverlayLayer = currentPhase === 'active' ? nutritionLayer : ingredientsLayer;

    if (prevPhase === 'base') {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(12);
        } catch {
          // Ignorar si el navegador bloquea vibración
        }
      }

      if (slashBlade) {
        tl.fromTo(
          slashBlade,
          { x: -140, y: 74, scaleX: 0.25, rotation: -28, autoAlpha: 0 },
          { x: 0, y: 0, scaleX: 1.05, rotation: -28, autoAlpha: 1, duration: 0.085, ease: 'power3.out', force3D: true },
          0
        ).to(
          slashBlade,
          { x: 150, y: -80, scaleX: 0.32, autoAlpha: 0, duration: 0.13, ease: 'power2.in', force3D: true },
          0.085
        );
      }

      if (slashFlash) {
        tl.fromTo(
          slashFlash,
          { scale: 0.45, autoAlpha: 0 },
          { scale: 1.12, autoAlpha: 0.92, duration: 0.085, ease: 'power2.out', force3D: true },
          0.015
        ).to(
          slashFlash,
          { scale: 1.38, autoAlpha: 0, duration: 0.2, ease: 'power2.out', force3D: true },
          0.1
        );
      }

      if (intactImg) {
        tl.to(intactImg, { scale: 0.91, rotation: -1.6, autoAlpha: 0, duration: 0.14, ease: 'power2.in', force3D: true }, 0);
      }
      if (lightBeam) {
        tl.to(lightBeam, { scaleX: 1.1, opacity: 1, duration: 0.26, ease: 'power3.out', force3D: true }, 0);
      }
      if (spotlight) {
        tl.to(spotlight, { scale: 1.12, opacity: 1, duration: 0.26, ease: 'power3.out', force3D: true }, 0);
      }
      if (hasDedicatedCut && cutImg) {
        tl.fromTo(
          cutImg,
          { scale: 0.91, rotation: 1.8, autoAlpha: 0 },
          { scale: 1.06, rotation: 0, autoAlpha: 1, duration: 0.32, ease: 'back.out(1.65)', force3D: true },
          0.045
        );
      } else if (splitFallback && splitLeft && splitRight) {
        tl.fromTo(splitFallback, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08, ease: 'none' }, 0.01)
          .fromTo(
            splitLeft,
            { x: 0, rotation: 0 },
            { x: -24, rotation: -4.2, duration: 0.32, ease: 'back.out(1.7)', force3D: true },
            0.035
          )
          .fromTo(
            splitRight,
            { x: 0, rotation: 0 },
            { x: 24, rotation: 4.2, duration: 0.32, ease: 'back.out(1.7)', force3D: true },
            0.035
          );
      }

      if (prevOverlayLayer) {
        gsap.set(prevOverlayLayer, { scale: 0.72, rotation: 0, autoAlpha: 0 });
      }
      if (activeBurstLayer) {
        tl.fromTo(
          activeBurstLayer,
          { x: 0, scale: 0.62, rotation: -4, autoAlpha: 0 },
          { x: 0, scale: 1.12, rotation: 0, autoAlpha: 1, duration: 0.34, ease: 'back.out(1.35)', force3D: true },
          0.06
        );
      }
    } else {
      if (slashBlade) gsap.set(slashBlade, { autoAlpha: 0 });
      if (slashFlash) gsap.set(slashFlash, { autoAlpha: 0 });

      // Asegura que el corte siga abierto si el cambio de fase ocurre a mitad de otro tween
      if (intactImg) tl.to(intactImg, { scale: 0.96, rotation: 0, autoAlpha: 0, duration: 0.14, ease: 'power2.out', force3D: true }, 0);
      if (hasDedicatedCut && cutImg) {
        tl.to(cutImg, { scale: 1.06, rotation: 0, autoAlpha: 1, duration: 0.2, ease: 'power2.out', force3D: true }, 0);
      } else if (splitFallback && splitLeft && splitRight) {
        tl.to(splitFallback, { autoAlpha: 1, duration: 0.12, ease: 'none' }, 0)
          .to(splitLeft, { x: -24, rotation: -4.2, duration: 0.2, ease: 'power2.out', force3D: true }, 0)
          .to(splitRight, { x: 24, rotation: 4.2, duration: 0.2, ease: 'power2.out', force3D: true }, 0);
      }

      if (prevOverlayLayer) {
        tl.to(prevOverlayLayer, { scale: 0.78, rotation: 0, autoAlpha: 0, duration: 0.18, ease: 'power2.out', force3D: true }, 0);
      }
      if (activeBurstLayer) {
        tl.fromTo(
          activeBurstLayer,
          { x: 0, scale: 0.72, rotation: 3, autoAlpha: 0 },
          { x: 0, scale: 1.12, rotation: 0, autoAlpha: 1, duration: 0.3, ease: 'back.out(1.25)', force3D: true },
          0.04
        );
      }
    }

    actionTl = tl;
  };

  const build = (phase = 'base') => {
    if (!gsap || !frameEl) return;
    currentPhase = normalizePhase(phase);
    onPhaseChange?.(currentPhase);
    applyImmediatePhase(currentPhase);
  };

  const destroy = () => {
    killActionTl();
  };

  return {
    rebuild: build,
    setPhase,
    getPhase: () => currentPhase,
    destroy,
  };
}

let dnaCommitSeq = 0;

/* Transición lateral entre jabones en ADN */
export function animateDnaSoapSwap(stageEl, direction = 1) {
  const gsap = getGsap();
  if (!gsap || !stageEl || !direction) return;

  dnaCommitSeq += 1;
  stageEl.classList.remove('is-dragging');

  const soapLayer = stageEl.querySelector('#dna-soap-layer');
  const ingredientsLayer = stageEl.querySelector('#dna-ingredients-layer');
  const nutritionLayer = stageEl.querySelector('#dna-nutrition-layer');
  const peekPrev = stageEl.querySelector('#dna-peek-prev');
  const peekNext = stageEl.querySelector('#dna-peek-next');
  const peeks = [peekPrev, peekNext].filter(Boolean);

  if (soapLayer) gsap.killTweensOf(soapLayer, 'x,scale,rotationY,opacity');
  if (ingredientsLayer) gsap.killTweensOf(ingredientsLayer, 'x,scale,opacity,visibility');
  if (nutritionLayer) gsap.killTweensOf(nutritionLayer, 'x,scale,opacity,visibility');
  if (peeks.length) gsap.killTweensOf(peeks);

  if (prefersReducedMotion()) {
    if (soapLayer) gsap.set(soapLayer, { x: 0, scale: 1, rotationY: 0, opacity: 1 });
    if (peeks.length) gsap.set(peeks, { x: 0, scale: 0.62, opacity: 0.25 });
    return;
  }

  const stageW = stageEl.clientWidth || 390;
  const slideInDist = Math.min(stageW * 0.55, 220);
  const phase = stageEl.dataset.phase || 'base';

  if (soapLayer) {
    gsap.fromTo(
      soapLayer,
      { x: direction * slideInDist, scale: 1, rotationY: direction * 8, opacity: 0 },
      { x: 0, scale: 1, rotationY: 0, opacity: 1, duration: 0.35, ease: 'power3.out', force3D: true }
    );
  }

  if (ingredientsLayer) {
    if (phase === 'active') {
      gsap.fromTo(
        ingredientsLayer,
        { x: direction * 24, scale: 1.06, autoAlpha: 0 },
        { x: 0, scale: 1.12, autoAlpha: 1, duration: 0.35, ease: 'power3.out', force3D: true }
      );
    } else {
      gsap.set(ingredientsLayer, { x: 0, scale: 0.72, autoAlpha: 0 });
    }
  }

  if (nutritionLayer) {
    if (phase === 'nutrition') {
      gsap.fromTo(
        nutritionLayer,
        { x: direction * 24, scale: 1.06, autoAlpha: 0 },
        { x: 0, scale: 1.12, autoAlpha: 1, duration: 0.35, ease: 'power3.out', force3D: true }
      );
    } else {
      gsap.set(nutritionLayer, { x: 0, scale: 0.72, autoAlpha: 0 });
    }
  }

  if (peeks.length) {
    gsap.fromTo(
      peeks,
      { scale: 0.54, opacity: 0.08 },
      { x: 0, scale: 0.62, opacity: 0.25, duration: 0.35, ease: 'power3.out', force3D: true }
    );
  }
}

/* Salida previa al pulsar flechas o puntos del selector */
export function animateDnaArrowSwap(stageEl, direction = 1, onMidpoint) {
  const gsap = getGsap();
  if (!gsap || !stageEl || prefersReducedMotion()) {
    onMidpoint?.();
    return;
  }

  const soapLayer = stageEl.querySelector('#dna-soap-layer');
  const stageW = stageEl.clientWidth || 390;
  if (!soapLayer) {
    onMidpoint?.();
    return;
  }

  const seq = ++dnaCommitSeq;
  stageEl.classList.remove('is-dragging');
  gsap.killTweensOf(soapLayer, 'x,rotationY,opacity');
  gsap.to(soapLayer, {
    x: -direction * Math.min(stageW * 0.42, 160),
    rotationY: -direction * 6,
    opacity: 0,
    duration: 0.14,
    ease: 'power2.in',
    force3D: true,
    onComplete: () => {
      if (seq === dnaCommitSeq) onMidpoint?.();
    },
  });
}

/* Swipe 1:1 con touchmove no pasivo para no chocar con el scroll vertical */
export function bindDnaSwipe(stageEl, { onCommit, onTap } = {}) {
  const gsap = getGsap();
  if (!stageEl) return () => {};

  let active = false;
  let isMouse = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let startTime = 0;
  let lastTouchEndAt = 0;
  let axis = null;
  let wasDrag = false;

  const clamp = (min, max, val) => Math.max(min, Math.min(max, val));

  const getNodes = () => ({
    soapLayer: stageEl.querySelector('#dna-soap-layer'),
    ingredientsLayer: stageEl.querySelector('#dna-ingredients-layer'),
    nutritionLayer: stageEl.querySelector('#dna-nutrition-layer'),
    peekPrev: stageEl.querySelector('#dna-peek-prev'),
    peekNext: stageEl.querySelector('#dna-peek-next'),
  });

  const resetVisuals = (immediate = false) => {
    stageEl.classList.remove('is-dragging');
    const { soapLayer, ingredientsLayer, nutritionLayer, peekPrev, peekNext } = getNodes();
    const peeks = [peekPrev, peekNext].filter(Boolean);
    const phase = stageEl.dataset.phase || 'base';
    if (!gsap) return;
    if (immediate || prefersReducedMotion()) {
      if (soapLayer) gsap.set(soapLayer, { x: 0, scale: 1, rotationY: 0, opacity: 1 });
      if (ingredientsLayer && phase === 'active') gsap.set(ingredientsLayer, { x: 0, opacity: 1 });
      if (nutritionLayer && phase === 'nutrition') gsap.set(nutritionLayer, { x: 0, opacity: 1 });
      if (peeks.length) gsap.set(peeks, { x: 0, scale: 0.62, opacity: 0.25 });
      return;
    }
    if (soapLayer) {
      gsap.killTweensOf(soapLayer, 'x,scale,rotationY,opacity');
      gsap.to(soapLayer, {
        x: 0,
        scale: 1,
        rotationY: 0,
        opacity: 1,
        duration: 0.26,
        ease: 'power3.out',
        force3D: true,
      });
    }
    if (ingredientsLayer && phase === 'active') {
      gsap.killTweensOf(ingredientsLayer, 'x,opacity');
      gsap.to(ingredientsLayer, { x: 0, opacity: 1, duration: 0.26, ease: 'power3.out', force3D: true });
    }
    if (nutritionLayer && phase === 'nutrition') {
      gsap.killTweensOf(nutritionLayer, 'x,opacity');
      gsap.to(nutritionLayer, { x: 0, opacity: 1, duration: 0.26, ease: 'power3.out', force3D: true });
    }
    if (peeks.length) {
      gsap.killTweensOf(peeks);
      gsap.to(peeks, { x: 0, scale: 0.62, opacity: 0.25, duration: 0.26, ease: 'power3.out', force3D: true });
    }
  };

  const begin = (clientX, clientY, fromMouse) => {
    dnaCommitSeq += 1;
    active = true;
    isMouse = fromMouse;
    startX = clientX;
    startY = clientY;
    lastX = clientX;
    lastY = clientY;
    startTime = performance.now();
    axis = null;
    wasDrag = false;
    const { soapLayer } = getNodes();
    if (gsap && soapLayer) {
      gsap.killTweensOf(soapLayer, 'x,scale,rotationY,opacity');
      gsap.set(soapLayer, { opacity: 1 });
      if (!prefersReducedMotion()) {
        gsap.to(soapLayer, {
          scale: 0.965,
          duration: 0.08,
          ease: 'power2.out',
          force3D: true,
          overwrite: 'auto',
        });
      }
    }
  };

  const move = (clientX, clientY, preventDefaultFn) => {
    if (!active) return;
    lastX = clientX;
    lastY = clientY;
    const dx = clientX - startX;
    const dy = clientY - startY;

    if (!axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        axis = 'y';
        active = false;
        resetVisuals();
        return;
      }
      axis = 'x';
      stageEl.classList.add('is-dragging');
    }

    if (axis !== 'x') return;
    preventDefaultFn?.();
    if (Math.abs(dx) > 10) wasDrag = true;
    if (!gsap || prefersReducedMotion()) return;

    const stageW = stageEl.clientWidth || 390;
    const maxFree = stageW * 0.42;
    const sign = dx < 0 ? -1 : 1;
    const absDx = Math.abs(dx);
    const liveX = absDx <= maxFree ? dx : sign * (maxFree + (absDx - maxFree) * 0.35);
    const rotY = clamp(-8, 8, (liveX / stageW) * 18);
    const ratio = clamp(0, 1, Math.abs(liveX) / (stageW * 0.45));
    const phase = stageEl.dataset.phase || 'base';

    const { soapLayer, ingredientsLayer, nutritionLayer, peekPrev, peekNext } = getNodes();
    if (soapLayer) {
      gsap.set(soapLayer, {
        x: liveX,
        scale: 1,
        rotationY: rotY,
        opacity: clamp(0.42, 1, 1 - ratio * 0.48),
        force3D: true,
      });
    }
    if (ingredientsLayer && phase === 'active') {
      gsap.set(ingredientsLayer, {
        x: liveX * 0.65,
        opacity: clamp(0.18, 1, 1 - ratio * 0.72),
        force3D: true,
      });
    }
    if (nutritionLayer && phase === 'nutrition') {
      gsap.set(nutritionLayer, {
        x: liveX * 0.65,
        opacity: clamp(0.18, 1, 1 - ratio * 0.72),
        force3D: true,
      });
    }

    const activePeek = dx < 0 ? peekNext : peekPrev;
    const idlePeek = dx < 0 ? peekPrev : peekNext;
    if (activePeek && phase === 'base') {
      gsap.set(activePeek, {
        x: dx < 0 ? -ratio * 26 : ratio * 26,
        scale: 0.62 + ratio * 0.16,
        opacity: 0.25 + ratio * 0.38,
        force3D: true,
      });
    }
    if (idlePeek && phase === 'base') {
      gsap.set(idlePeek, {
        x: 0,
        scale: 0.62 - ratio * 0.06,
        opacity: Math.max(0.08, 0.25 - ratio * 0.17),
        force3D: true,
      });
    }
  };

  const end = (clientX, clientY, cancelled = false) => {
    if (!active) return;
    active = false;
    isMouse = false;
    stageEl.classList.remove('is-dragging');

    if (cancelled) {
      if (axis === 'x' || wasDrag) resetVisuals();
      axis = null;
      wasDrag = false;
      return;
    }

    const dx = clientX - startX;
    const dy = clientY - startY;
    const stageW = stageEl.clientWidth || 390;
    const elapsed = Math.max(16, performance.now() - startTime);
    const velocity = Math.abs(dx) / elapsed;
    const shouldCommit =
      axis === 'x' && (Math.abs(dx) > stageW * 0.22 || (Math.abs(dx) > 28 && velocity > 0.42));

    if (shouldCommit) {
      const delta = dx < 0 ? 1 : -1;
      axis = null;
      wasDrag = false;
      const { soapLayer } = getNodes();
      if (gsap && soapLayer && !prefersReducedMotion()) {
        const seq = ++dnaCommitSeq;
        gsap.to(soapLayer, {
          x: -delta * Math.min(stageW * 0.72, 280),
          scale: 1,
          rotationY: -delta * 8,
          opacity: 0,
          duration: 0.12,
          ease: 'power2.in',
          force3D: true,
          onComplete: () => {
            if (seq === dnaCommitSeq) onCommit?.(delta);
          },
        });
      } else {
        onCommit?.(delta);
      }
      return;
    }

    if (axis === 'x' || wasDrag || Math.abs(dx) > 10 || Math.abs(dy) > 10) {
      resetVisuals();
      axis = null;
      wasDrag = false;
      return;
    }

    axis = null;
    wasDrag = false;
    onTap?.();
  };

  const onTouchStart = (e) => {
    if (e.touches.length !== 1) {
      if (active) end(lastX, lastY, true);
      return;
    }
    const t = e.touches[0];
    begin(t.clientX, t.clientY, false);
  };

  const onTouchMove = (e) => {
    if (!active || e.touches.length !== 1) return;
    const t = e.touches[0];
    move(t.clientX, t.clientY, () => {
      if (e.cancelable) e.preventDefault();
    });
  };

  const onTouchEnd = (e) => {
    lastTouchEndAt = performance.now();
    const t = e.changedTouches[0];
    end(t ? t.clientX : lastX, t ? t.clientY : lastY, false);
  };

  const onTouchCancel = () => {
    lastTouchEndAt = performance.now();
    end(lastX, lastY, true);
  };

  const onMouseDown = (e) => {
    if (e.button !== 0 || performance.now() - lastTouchEndAt < 500) return;
    begin(e.clientX, e.clientY, true);
  };

  const onMouseMove = (e) => {
    if (!active || !isMouse) return;
    move(e.clientX, e.clientY);
  };

  const onMouseUp = (e) => {
    if (!active || !isMouse) return;
    end(e.clientX, e.clientY, false);
  };

  stageEl.addEventListener('touchstart', onTouchStart, { passive: true });
  stageEl.addEventListener('touchmove', onTouchMove, { passive: false });
  stageEl.addEventListener('touchend', onTouchEnd);
  stageEl.addEventListener('touchcancel', onTouchCancel);
  stageEl.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);

  return () => {
    stageEl.removeEventListener('touchstart', onTouchStart);
    stageEl.removeEventListener('touchmove', onTouchMove);
    stageEl.removeEventListener('touchend', onTouchEnd);
    stageEl.removeEventListener('touchcancel', onTouchCancel);
    stageEl.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  };
}

/* Cambio entre descripciones de capas */
export function animateDnaCardSwap(targetEl) {
  const gsap = getGsap();
  if (!gsap || !targetEl || prefersReducedMotion()) return;

  gsap.fromTo(
    targetEl,
    { y: 5, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.22, ease: 'power2.out', force3D: true, clearProps: 'transform,opacity,visibility' }
  );
}

/* Feedback al agregar desde ADN */
export function animateDnaAddFeedback(btnEl, dnaCartBtn, headerCartBtn, floatingCartBtn) {
  const gsap = getGsap();
  if (!gsap || prefersReducedMotion()) return;

  if (btnEl) {
    gsap.fromTo(
      btnEl,
      { scale: 0.98 },
      { scale: 1, duration: 0.2, ease: 'power2.out', clearProps: 'transform' }
    );
  }

  if (dnaCartBtn) {
    gsap.fromTo(
      dnaCartBtn,
      { scale: 1.15 },
      { scale: 1, duration: 0.22, ease: 'power2.out', clearProps: 'transform' }
    );
    const dnaBadge = dnaCartBtn.querySelector('#dna-cart-count');
    if (dnaBadge) {
      gsap.fromTo(
        dnaBadge,
        { scale: 1.28 },
        { scale: 1, duration: 0.24, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }

  animateCartBounce(headerCartBtn, floatingCartBtn);
}

/* Entrada y salida del toast global */
export function animateToastIn(toastEl) {
  const gsap = getGsap();
  if (!gsap || !toastEl || prefersReducedMotion()) return;

  gsap.killTweensOf(toastEl);
  gsap.fromTo(
    toastEl,
    { y: 10, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.22, ease: 'power2.out', force3D: true }
  );
}

export function animateToastOut(toastEl, onComplete) {
  const gsap = getGsap();
  if (!gsap || !toastEl || prefersReducedMotion()) {
    onComplete?.();
    return;
  }

  gsap.killTweensOf(toastEl);
  gsap.to(toastEl, {
    y: 8,
    opacity: 0,
    duration: 0.2,
    ease: 'power2.out',
    force3D: true,
    clearProps: 'transform,opacity',
    onComplete,
  });
}
