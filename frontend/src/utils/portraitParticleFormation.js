import { gsap, ScrollTrigger } from './gsapAnimations';

const ALPHA_THRESHOLD = 28;
const DEFAULT_MAX_DESKTOP_PARTICLES = 6200;
const DEFAULT_MAX_TABLET_PARTICLES = 3400;

/**
 * Detects constrained hardware or data-saver environments for lightweight fallback.
 */
export const isLowPerformanceDevice = () => {
  if (typeof navigator === 'undefined') return false;
  if (navigator.connection?.saveData) return true;
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) {
    return true;
  }
  if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) {
    return true;
  }
  return false;
};

/**
 * Computes the rendered bitmap rectangle inside an <img> using object-fit: contain
 * and object-position: bottom right so canvas dots align 1:1 with the image.
 */
const computePortraitDrawRect = (imgEl) => {
  const boxW = imgEl.offsetWidth;
  const boxH = imgEl.offsetHeight;
  const natW = imgEl.naturalWidth;
  const natH = imgEl.naturalHeight;

  if (!boxW || !boxH || !natW || !natH) {
    return null;
  }

  const scale = Math.min(boxW / natW, boxH / natH);
  const drawW = natW * scale;
  const drawH = natH * scale;
  const drawX = boxW - drawW;
  const drawY = boxH - drawH;

  return {
    boxLeft: imgEl.offsetLeft,
    boxTop: imgEl.offsetTop,
    boxW,
    boxH,
    drawX,
    drawY,
    drawW,
    drawH,
  };
};

/**
 * Samples opaque pixels from the portrait image and distributes fine circular dots
 * across all four sides of the viewport for omnidirectional entrance & scroll scatter.
 */
const samplePortraitDots = (
  imgEl,
  rect,
  padLeft,
  padTop,
  canvasW,
  canvasH,
  maxParticles
) => {
  const sampleW = Math.max(1, Math.round(rect.drawW));
  const sampleH = Math.max(1, Math.round(rect.drawH));

  const offscreen = document.createElement('canvas');
  offscreen.width = sampleW;
  offscreen.height = sampleH;

  const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!offCtx) return [];

  offCtx.drawImage(imgEl, 0, 0, sampleW, sampleH);

  let imageData;
  try {
    imageData = offCtx.getImageData(0, 0, sampleW, sampleH).data;
  } catch {
    offscreen.width = 0;
    offscreen.height = 0;
    return [];
  }

  let opaqueProbe = 0;
  const probeStep = 4;
  for (let y = 0; y < sampleH; y += probeStep) {
    const rowOffset = y * sampleW;
    for (let x = 0; x < sampleW; x += probeStep) {
      if (imageData[(rowOffset + x) * 4 + 3] >= ALPHA_THRESHOLD) {
        opaqueProbe += 1;
      }
    }
  }

  const estimatedOpaque = opaqueProbe * probeStep * probeStep;
  let step = 4;
  while (step < 9 && estimatedOpaque / (step * step) > maxParticles) {
    step += 1;
  }

  const centerX = padLeft + rect.drawX + sampleW * 0.5;
  const centerY = padTop + rect.drawY + sampleH * 0.46;
  const minMargin = 10;
  const dots = [];

  for (let y = 0; y < sampleH; y += step) {
    const rowOffset = y * sampleW;
    const verticalBias = (1 - y / sampleH) * 0.08;

    for (let x = 0; x < sampleW; x += step) {
      const idx = (rowOffset + x) * 4;
      const alpha = imageData[idx + 3];
      if (alpha < ALPHA_THRESHOLD) continue;

      // Slight quantization enables fast batched arc() drawing by color bucket
      const r = imageData[idx] & 0xf8;
      const g = imageData[idx + 1] & 0xf8;
      const b = imageData[idx + 2] & 0xf8;

      const tx = padLeft + rect.drawX + x;
      const ty = padTop + rect.drawY + y;

      // Distribute dot origins evenly across ALL four sides & corners of the hero
      const sideRoll = Math.random();
      let sx;
      let sy;

      if (sideRoll < 0.28) {
        // Left side / far-left hero region
        sx = minMargin + Math.random() * Math.max(80, centerX * 0.65);
        sy = minMargin + Math.random() * (canvasH - minMargin * 2);
      } else if (sideRoll < 0.52) {
        // Top sky region
        sx = minMargin + Math.random() * (canvasW - minMargin * 2);
        sy = minMargin + Math.random() * Math.max(80, padTop + sampleH * 0.25);
      } else if (sideRoll < 0.72) {
        // Right side edge
        sx = Math.max(minMargin, canvasW - Math.max(110, canvasW - (padLeft + rect.drawX + sampleW * 0.72)) * Math.random());
        sy = minMargin + Math.random() * (canvasH - minMargin * 2);
      } else if (sideRoll < 0.88) {
        // Bottom edge region
        sx = minMargin + Math.random() * (canvasW - minMargin * 2);
        sy = Math.max(minMargin, canvasH - Math.max(90, canvasH * 0.35) * Math.random());
      } else {
        // Full 360-degree radial halo around the portrait
        const angle = Math.random() * Math.PI * 2;
        const distX = canvasW * (0.28 + Math.random() * 0.44);
        const distY = canvasH * (0.28 + Math.random() * 0.44);
        sx = Math.min(canvasW - minMargin, Math.max(minMargin, centerX + Math.cos(angle) * distX));
        sy = Math.min(canvasH - minMargin, Math.max(minMargin, centerY + Math.sin(angle) * distY));
      }

      const dx = tx - sx;
      const dy = ty - sy;
      const travelAngle = Math.atan2(dy, dx);
      const arcSign = Math.random() > 0.5 ? 1 : -1;
      const arcMag = 14 + Math.random() * 34;
      const perpX = -Math.sin(travelAngle) * arcMag * arcSign;
      const perpY = Math.cos(travelAngle) * arcMag * arcSign;

      const startT = Math.min(0.24, Math.max(0, verticalBias + Math.random() * 0.16));
      const durationT = 0.58 + Math.random() * (0.98 - startT - 0.58);

      // True fine circular little dots
      const flightRadius = 0.65 + Math.random() * 0.75;
      const settledRadius = Math.min(step * 0.48, 1.15 + Math.random() * 0.65);

      dots.push({
        sx,
        sy,
        tx,
        ty,
        perpX,
        perpY,
        startT,
        invDurationT: 1 / Math.max(0.2, durationT),
        color: `rgb(${r},${g},${b})`,
        alpha: alpha / 255,
        flightRadius,
        settledRadius,
      });
    }
  }

  offscreen.width = 0;
  offscreen.height = 0;

  // Sort by color so we batch thousands of circular arc() calls with minimal draw calls
  dots.sort((a, b) => (a.color < b.color ? -1 : a.color > b.color ? 1 : 0));

  return dots;
};

/**
 * Creates a persistent portrait dot-particle controller that supports:
 * 1) Initial entrance gathering little dots from every side into the portrait
 * 2) Bidirectional GSAP ScrollTrigger scatter on scroll down & re-assembly on scroll up
 */
export const createPortraitParticleController = ({ wrapperEl, imgEl }) => {
  const noop = () => {};

  if (!wrapperEl || !imgEl) {
    return {
      createEntranceTimeline: () => gsap.timeline(),
      showSettledImmediately: noop,
      attachScrollScatter: noop,
      cleanup: noop,
    };
  }

  const isVisible =
    imgEl.offsetWidth > 0 &&
    imgEl.offsetHeight > 0 &&
    window.getComputedStyle(wrapperEl).display !== 'none';

  if (!isVisible) {
    gsap.set(imgEl, { clearProps: 'opacity,transform,position,zIndex' });
    return {
      createEntranceTimeline: () => gsap.timeline(),
      showSettledImmediately: noop,
      attachScrollScatter: noop,
      cleanup: noop,
    };
  }

  const createFallbackController = () => {
    let fallbackTl = null;
    let scrollTrigger = null;

    return {
      createEntranceTimeline: () => {
        fallbackTl = gsap.timeline({
          onComplete: () => {
            gsap.set(wrapperEl, { clearProps: 'transform,transformOrigin' });
            gsap.set(imgEl, { clearProps: 'opacity,transform,position,zIndex' });
          },
        });
        fallbackTl.fromTo(
          wrapperEl,
          { scale: 0.86, transformOrigin: 'bottom center' },
          {
            scale: 1,
            duration: 1.05,
            ease: 'power3.out',
            clearProps: 'transform,transformOrigin',
          },
          0
        );
        fallbackTl.fromTo(
          imgEl,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'opacity,transform,position,zIndex',
          },
          0
        );
        return fallbackTl;
      },
      showSettledImmediately: () => {
        gsap.set(wrapperEl, { clearProps: 'transform,transformOrigin' });
        gsap.set(imgEl, { clearProps: 'opacity,transform,position,zIndex' });
      },
      attachScrollScatter: (triggerEl) => {
        if (!triggerEl) return;
        scrollTrigger = ScrollTrigger.create({
          trigger: triggerEl,
          start: 'top top',
          end: 'bottom 20%',
          scrub: 0.45,
          onUpdate: (self) => {
            gsap.set(imgEl, { opacity: Math.max(0, 1 - self.progress * 1.3) });
          },
        });
      },
      cleanup: () => {
        fallbackTl?.kill();
        scrollTrigger?.kill();
        gsap.set(wrapperEl, { clearProps: 'transform,transformOrigin' });
        gsap.set(imgEl, { clearProps: 'opacity,transform,position,zIndex' });
      },
    };
  };

  if (!imgEl.complete || imgEl.naturalWidth === 0 || isLowPerformanceDevice()) {
    return createFallbackController();
  }

  const rect = computePortraitDrawRect(imgEl);
  if (!rect) {
    return createFallbackController();
  }

  const isTablet = window.innerWidth < 992;
  const maxParticles = isTablet ? DEFAULT_MAX_TABLET_PARTICLES : DEFAULT_MAX_DESKTOP_PARTICLES;

  // Span full hero viewport bounds around the portrait so dots enter from & scatter to all sides
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const padLeft = Math.round(Math.max(200, vw * 0.62));
  const padRight = Math.round(Math.max(100, vw * 0.22));
  const padTop = Math.round(Math.max(120, vh * 0.42));
  const padBottom = Math.round(Math.max(80, vh * 0.22));

  const canvasCssW = rect.boxW + padLeft + padRight;
  const canvasCssH = rect.boxH + padTop + padBottom;

  const dots = samplePortraitDots(
    imgEl,
    rect,
    padLeft,
    padTop,
    canvasCssW,
    canvasCssH,
    maxParticles
  );

  if (dots.length === 0) {
    return createFallbackController();
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-portrait-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.left = `${rect.boxLeft - padLeft}px`;
  canvas.style.top = `${rect.boxTop - padTop}px`;
  canvas.style.width = `${canvasCssW}px`;
  canvas.style.height = `${canvasCssH}px`;

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(canvasCssW * dpr);
  canvas.height = Math.round(canvasCssH * dpr);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return createFallbackController();
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  gsap.set(imgEl, { position: 'relative', zIndex: 2 });
  wrapperEl.insertBefore(canvas, imgEl);

  const state = {
    assembleProgress: 1,
    canvasAlphaScale: 1,
  };

  let isCleanedUp = false;
  let entranceTl = null;
  let scatterTrigger = null;

  const renderDots = () => {
    if (isCleanedUp) return;

    const p = state.assembleProgress;
    const alphaScale = state.canvasAlphaScale;
    ctx.clearRect(0, 0, canvasCssW, canvasCssH);

    if (alphaScale <= 0.005) return;

    let currentColor = '';
    let pathOpen = false;

    for (let i = 0; i < dots.length; i += 1) {
      const pt = dots[i];
      const rawU = (p - pt.startT) * pt.invDurationT;
      if (rawU <= 0) continue;

      const u = rawU >= 1 ? 1 : rawU;
      const inv = 1 - u;
      const eased = 1 - inv * inv * inv;
      const arcWeight = Math.sin(u * Math.PI) * (1 - eased);

      const x = pt.sx + (pt.tx - pt.sx) * eased + pt.perpX * arcWeight;
      const y = pt.sy + (pt.ty - pt.sy) * eased + pt.perpY * arcWeight;

      const sizeIn = u < 0.16 ? u / 0.16 : 1;
      const settleBlend = u > 0.72 ? (u - 0.72) / 0.28 : 0;
      const radius =
        (pt.flightRadius + (pt.settledRadius - pt.flightRadius) * settleBlend) * sizeIn;

      if (radius <= 0.05) continue;

      if (pt.color !== currentColor) {
        if (pathOpen) {
          ctx.fill();
        }
        currentColor = pt.color;
        ctx.fillStyle = currentColor;
        ctx.globalAlpha = Math.min(1, 0.94 * alphaScale);
        ctx.beginPath();
        pathOpen = true;
      }

      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }

    if (pathOpen) {
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const createEntranceTimeline = () => {
    state.assembleProgress = 0;
    state.canvasAlphaScale = 1;

    gsap.set(wrapperEl, { scale: 0.84, transformOrigin: 'bottom center' });
    gsap.set(imgEl, { opacity: 0, scale: 0.96 });
    gsap.set(canvas, { opacity: 1 });
    renderDots();

    entranceTl = gsap.timeline({
      onComplete: () => {
        if (isCleanedUp) return;
        gsap.set(wrapperEl, { clearProps: 'transform,transformOrigin' });
        gsap.set(imgEl, { opacity: 1, scale: 1 });
        gsap.set(canvas, { opacity: 0 });
      },
    });

    entranceTl.to(
      wrapperEl,
      {
        scale: 1,
        duration: 1.72,
        ease: 'power3.out',
      },
      0
    );

    entranceTl.to(
      state,
      {
        assembleProgress: 1,
        duration: 1.54,
        ease: 'none',
        onUpdate: renderDots,
      },
      0
    );

    entranceTl.to(
      imgEl,
      {
        opacity: 1,
        scale: 1,
        duration: 0.48,
        ease: 'power2.out',
      },
      1.18
    );

    entranceTl.to(
      canvas,
      {
        opacity: 0,
        duration: 0.3,
        ease: 'power2.inOut',
      },
      1.54
    );

    return entranceTl;
  };

  const showSettledImmediately = () => {
    state.assembleProgress = 1;
    state.canvasAlphaScale = 1;
    gsap.set(wrapperEl, { clearProps: 'transform,transformOrigin' });
    gsap.set(imgEl, { opacity: 1, scale: 1 });
    gsap.set(canvas, { opacity: 0 });
    renderDots();
  };

  const attachScrollScatter = (triggerEl) => {
    if (!triggerEl || isCleanedUp) return;
    scatterTrigger?.kill();

    const applyScrollProgress = (scrollP) => {
      if (isCleanedUp) return;

      // Crossfade crisp <img> -> dot canvas right at scroll start, then scatter dots outward
      const imgFade = Math.max(0, 1 - scrollP * 7.5);
      const canvasFadeIn = Math.min(1, scrollP * 7.5);
      const tailFade = scrollP > 0.78 ? Math.max(0, 1 - (scrollP - 0.78) / 0.22) : 1;

      state.assembleProgress = Math.max(0, 1 - scrollP * 1.05);
      state.canvasAlphaScale = canvasFadeIn * tailFade;

      gsap.set(imgEl, { opacity: imgFade });
      gsap.set(canvas, { opacity: scrollP > 0.002 ? 1 : 0 });
      if (scrollP > 0.002) {
        renderDots();
      }
    };

    scatterTrigger = ScrollTrigger.create({
      trigger: triggerEl,
      start: 'top top',
      end: 'bottom 18%',
      scrub: 0.45,
      onUpdate: (self) => applyScrollProgress(self.progress),
    });

    if (scatterTrigger.progress > 0.002) {
      applyScrollProgress(scatterTrigger.progress);
    }
  };

  const cleanup = () => {
    if (isCleanedUp) return;
    isCleanedUp = true;
    entranceTl?.kill();
    scatterTrigger?.kill();
    dots.length = 0;
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
    canvas.width = 0;
    canvas.height = 0;
    gsap.set(wrapperEl, { clearProps: 'transform,transformOrigin' });
    gsap.set(imgEl, { clearProps: 'opacity,transform,position,zIndex' });
  };

  return {
    createEntranceTimeline,
    showSettledImmediately,
    attachScrollScatter,
    cleanup,
  };
};
