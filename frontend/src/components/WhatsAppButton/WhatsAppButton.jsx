import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { gsap, GSAP_EASE, prefersReducedMotion } from '../../utils/gsapAnimations';
import { useEntrance } from '../../context/EntranceContext';
import { whatsappConfig } from '../../data/portfolioData';
import './WhatsAppButton.css';

const buildWhatsAppUrl = (phoneNumber, message, defaultCountryCode = '91') => {
  let sanitizedDigits = String(phoneNumber || '').replace(/\D/g, '');
  if (sanitizedDigits.startsWith('00')) {
    sanitizedDigits = sanitizedDigits.slice(2);
  }
  // If a 10-digit local mobile number is provided without a country code, prepend defaultCountryCode
  if (sanitizedDigits.length === 10 && defaultCountryCode) {
    sanitizedDigits = `${String(defaultCountryCode).replace(/\D/g, '')}${sanitizedDigits}`;
  }
  const encodedMessage = encodeURIComponent(message || '');

  if (sanitizedDigits) {
    return `https://wa.me/${sanitizedDigits}?text=${encodedMessage}`;
  }

  return `https://wa.me/?text=${encodedMessage}`;
};

export const WhatsAppButton = ({
  phoneNumber = whatsappConfig.phoneNumber,
  message = whatsappConfig.defaultMessage,
  label = whatsappConfig.ctaLabel,
}) => {
  const { isIntroActive } = useEntrance();
  const location = useLocation();

  const [isDockCleared, setIsDockCleared] = useState(false);
  const [isReducedExpanded, setIsReducedExpanded] = useState(false);

  const rootRef = useRef(null);
  const floatWrapRef = useRef(null);
  const pulseRingRef = useRef(null);
  const buttonRef = useRef(null);
  const labelWrapRef = useRef(null);

  const waitedForIntroRef = useRef(isIntroActive);
  const hasRevealedRef = useRef(false);
  const floatTweenRef = useRef(null);
  const pulseTlRef = useRef(null);
  const hoverTlRef = useRef(null);
  const isHoveredRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isExpandedRef = useRef(false);

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(phoneNumber, message),
    [phoneNumber, message]
  );

  // Prevent overlap with the hero bottom-left social dock on medium viewports (768px - 1399px)
  useEffect(() => {
    let frameId = null;

    const checkDockOverlap = () => {
      frameId = null;
      const dockEl = document.querySelector('.hero-social-dock');
      if (!dockEl) {
        setIsDockCleared(false);
        return;
      }

      const rect = dockEl.getBoundingClientRect();
      const overlapsBottomLeft =
        rect.width > 0 &&
        rect.height > 0 &&
        rect.left < 104 &&
        rect.right > 10 &&
        rect.bottom > window.innerHeight - 96 &&
        rect.top < window.innerHeight;

      setIsDockCleared(overlapsBottomLeft);
    };

    const scheduleCheck = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(checkDockOverlap);
    };

    scheduleCheck();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [location.pathname, isIntroActive]);

  // Keep button hidden during intro animation, then reveal and run idle loops
  useLayoutEffect(() => {
    const rootEl = rootRef.current;
    const floatWrapEl = floatWrapRef.current;
    const pulseRingEl = pulseRingRef.current;
    const buttonEl = buttonRef.current;
    const labelWrapEl = labelWrapRef.current;

    if (!rootEl || !floatWrapEl || !pulseRingEl || !buttonEl || !labelWrapEl) {
      return;
    }

    if (isIntroActive) {
      gsap.set(rootEl, { autoAlpha: 0, y: 28, scale: 0.84 });
      return;
    }

    if (prefersReducedMotion()) {
      hasRevealedRef.current = true;
      gsap.set(rootEl, { autoAlpha: 1, y: 0, scale: 1, clearProps: 'transform' });
      return;
    }

    const ctx = gsap.context(() => {
      floatTweenRef.current = gsap.to(floatWrapEl, {
        y: -5,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: GSAP_EASE.float,
        paused: true,
      });

      pulseTlRef.current = gsap.timeline({
        repeat: -1,
        repeatDelay: 2.8,
        delay: 0.4,
        paused: true,
      });
      pulseTlRef.current.fromTo(
        pulseRingEl,
        { scale: 1, opacity: 0.55 },
        { scale: 1.62, opacity: 0, duration: 1.45, ease: 'power2.out' }
      );

      const startIdleLoops = () => {
        hasRevealedRef.current = true;
        if (!isHoveredRef.current && !isFocusedRef.current) {
          floatTweenRef.current?.play();
          pulseTlRef.current?.play(0);
        }
      };

      if (hasRevealedRef.current) {
        gsap.set(rootEl, { autoAlpha: 1, y: 0, scale: 1, clearProps: 'transform' });
        startIdleLoops();
        return;
      }

      const revealDelay = waitedForIntroRef.current ? 0.12 : 0.28;

      gsap.fromTo(
        rootEl,
        { autoAlpha: 0, y: 28, scale: 0.84 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          delay: revealDelay,
          ease: GSAP_EASE.reveal,
          clearProps: 'transform',
          onComplete: startIdleLoops,
        }
      );
    }, rootRef);

    return () => {
      hoverTlRef.current?.kill();
      floatTweenRef.current = null;
      pulseTlRef.current = null;
      hoverTlRef.current = null;
      ctx.revert();
    };
  }, [isIntroActive]);

  const syncExpandedState = useCallback(() => {
    const shouldExpand = isHoveredRef.current || isFocusedRef.current;
    if (shouldExpand === isExpandedRef.current) return;
    isExpandedRef.current = shouldExpand;

    const buttonEl = buttonRef.current;
    const labelWrapEl = labelWrapRef.current;
    const floatWrapEl = floatWrapRef.current;
    const pulseRingEl = pulseRingRef.current;

    if (!buttonEl || !labelWrapEl) return;

    if (prefersReducedMotion()) {
      setIsReducedExpanded(shouldExpand);
      return;
    }

    hoverTlRef.current?.kill();
    const collapsedWidth = buttonEl.offsetHeight || 54;

    if (shouldExpand) {
      floatTweenRef.current?.pause();
      pulseTlRef.current?.pause();

      if (floatWrapEl) {
        gsap.to(floatWrapEl, {
          y: 0,
          duration: 0.22,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }

      if (pulseRingEl) {
        gsap.to(pulseRingEl, {
          opacity: 0,
          duration: 0.18,
          overwrite: 'auto',
        });
      }

      const targetWidth = collapsedWidth + labelWrapEl.scrollWidth;
      const tl = gsap.timeline();
      hoverTlRef.current = tl;

      tl.to(
        buttonEl,
        {
          width: targetWidth,
          duration: 0.36,
          ease: 'power3.out',
        },
        0
      ).fromTo(
        labelWrapEl,
        { opacity: 0, x: -6 },
        { opacity: 1, x: 0, duration: 0.28, ease: 'power2.out' },
        0.08
      );
    } else {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(buttonEl, { clearProps: 'width' });
          if (!isHoveredRef.current && !isFocusedRef.current) {
            floatTweenRef.current?.play();
            pulseTlRef.current?.restart(true);
          }
        },
      });
      hoverTlRef.current = tl;

      tl.to(
        labelWrapEl,
        {
          opacity: 0,
          x: -6,
          duration: 0.18,
          ease: 'power2.in',
        },
        0
      ).to(
        buttonEl,
        {
          width: collapsedWidth,
          duration: 0.32,
          ease: 'power3.inOut',
        },
        0.04
      );
    }
  }, []);

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'touch') return;
    isHoveredRef.current = true;
    syncExpandedState();
  };

  const handlePointerLeave = (e) => {
    if (e.pointerType === 'touch') return;
    isHoveredRef.current = false;
    syncExpandedState();
  };

  const handleFocus = (e) => {
    if (!e.currentTarget.matches(':focus-visible')) return;
    isFocusedRef.current = true;
    syncExpandedState();
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    syncExpandedState();
  };

  return (
    <div
      ref={rootRef}
      className={`wa-floating-root${isIntroActive ? ' wa-intro-hidden' : ''}${isDockCleared ? ' wa-dock-cleared' : ''}`}
    >
      <div ref={floatWrapRef} className="wa-float-wrap">
        <span ref={pulseRingRef} className="wa-pulse-ring" aria-hidden="true" />
        <a
          ref={buttonRef}
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`wa-pill-btn${isReducedExpanded ? ' wa-reduced-expanded' : ''}`}
          aria-label={`${label} on WhatsApp`}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
        >
          <span className="wa-icon-slot" aria-hidden="true">
            <span className="wa-icon-badge">
              <FaWhatsapp className="wa-icon-svg" />
            </span>
          </span>
          <span ref={labelWrapRef} className="wa-label-wrap">
            <span className="wa-label-text">{label}</span>
          </span>
        </a>
      </div>
    </div>
  );
};

export default WhatsAppButton;
