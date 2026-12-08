import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../utils/gsapAnimations';
import { preloadHomeAssets } from '../utils/preloadAssets';
import {
  getFullscreenElement,
  isFullscreenSupported,
  isStandaloneDisplayMode,
  requestImmersiveFullscreen,
} from '../utils/fullscreen';

const ENTRANCE_SESSION_KEY = 'portfolio_home_entrance_played';
const FULLSCREEN_EXITED_KEY = 'portfolio_fullscreen_exited';

const EntranceContext = createContext(null);

const isHomePath = (pathname) => pathname === '/' || pathname === '/home';

const hasSessionFlag = () => {
  try {
    return window.sessionStorage.getItem(ENTRANCE_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
};

const setSessionFlag = () => {
  try {
    window.sessionStorage.setItem(ENTRANCE_SESSION_KEY, 'true');
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
};

const getSessionBool = (key) => {
  try {
    return window.sessionStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
};

const setSessionBool = (key) => {
  try {
    window.sessionStorage.setItem(key, 'true');
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
};

const IGNORED_FULLSCREEN_KEYS = new Set([
  'Escape',
  'Tab',
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'ContextMenu',
]);

export const EntranceProvider = ({ children }) => {
  const initialPathname =
    typeof window !== 'undefined' ? window.location.pathname : '/';
  const initialPlayed = hasSessionFlag();
  const initialShouldPlayIntro =
    isHomePath(initialPathname) && !initialPlayed && !prefersReducedMotion();

  const [isIntroActive, setIsIntroActive] = useState(initialShouldPlayIntro);

  const hasPlayedRef = useRef(initialPlayed);
  const navbarPlayedRef = useRef(initialPlayed);
  const isInitialHomeBootRef = useRef(initialShouldPlayIntro);
  const isIntroActiveRef = useRef(initialShouldPlayIntro);
  const navbarElRef = useRef(null);
  const preloadPromiseRef = useRef(null);
  const hasSignaledRevealRef = useRef(false);
  const revealSubscribersRef = useRef(new Set());

  const waitForHomeAssets = useCallback(() => {
    if (!preloadPromiseRef.current) {
      const initialIsDark =
        typeof document !== 'undefined' &&
        document.body.classList.contains('dark-theme');
      preloadPromiseRef.current = preloadHomeAssets({ isDark: initialIsDark });
    }
    return preloadPromiseRef.current;
  }, []);

  // Begin preloading essential home assets in parallel while IntroLoader plays
  useEffect(() => {
    if (isIntroActive) {
      waitForHomeAssets();
    }
  }, [isIntroActive, waitForHomeAssets]);

  // Integrate immersive fullscreen seamlessly with IntroLoader and first interaction
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }

    let isDisposed = false;
    let hasAttemptedFullscreen = false;
    let wasRootFullscreen =
      getFullscreenElement() === document.documentElement;
    let userExitedFullscreen = getSessionBool(FULLSCREEN_EXITED_KEY);
    let refreshRafId = null;

    const cleanupInteractionListeners = () => {
      document.removeEventListener('click', handleFirstInteraction, true);
      document.removeEventListener('keydown', handleFirstKeydown, true);
    };

    const handleFullscreenChange = () => {
      if (isDisposed) return;

      const currentFsEl = getFullscreenElement();
      const isRootFs = currentFsEl === document.documentElement;

      if (wasRootFullscreen && !currentFsEl) {
        userExitedFullscreen = true;
        setSessionBool(FULLSCREEN_EXITED_KEY);
        cleanupInteractionListeners();
      }

      wasRootFullscreen = isRootFs;

      if (refreshRafId !== null) {
        window.cancelAnimationFrame(refreshRafId);
      }
      refreshRafId = window.requestAnimationFrame(() => {
        refreshRafId = null;
        try {
          ScrollTrigger.refresh();
        } catch {
          // Ignore refresh errors during unmount
        }
      });
    };

    const triggerOnce = () => {
      if (
        isDisposed ||
        hasAttemptedFullscreen ||
        userExitedFullscreen ||
        !isFullscreenSupported() ||
        isStandaloneDisplayMode() ||
        getFullscreenElement()
      ) {
        cleanupInteractionListeners();
        return;
      }

      hasAttemptedFullscreen = true;
      cleanupInteractionListeners();
      requestImmersiveFullscreen().then((entered) => {
        if (!isDisposed && entered) {
          wasRootFullscreen =
            getFullscreenElement() === document.documentElement;
        }
      });
    };

    function handleFirstInteraction(event) {
      if (
        event.target instanceof Element &&
        (event.target.closest('.fullscreen-btn') ||
          event.target.closest('a[target="_blank"]'))
      ) {
        return;
      }
      triggerOnce();
    }

    function handleFirstKeydown(event) {
      if (event.isComposing || IGNORED_FULLSCREEN_KEYS.has(event.key)) {
        return;
      }
      triggerOnce();
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    if (
      !userExitedFullscreen &&
      isFullscreenSupported() &&
      !isStandaloneDisplayMode() &&
      !getFullscreenElement()
    ) {
      if (window.navigator?.userActivation?.isActive) {
        triggerOnce();
      } else {
        document.addEventListener('click', handleFirstInteraction, {
          capture: true,
          passive: true,
        });
        document.addEventListener('keydown', handleFirstKeydown, {
          capture: true,
          passive: true,
        });
      }
    }

    return () => {
      isDisposed = true;
      cleanupInteractionListeners();
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener(
        'webkitfullscreenchange',
        handleFullscreenChange
      );
      if (refreshRafId !== null) {
        window.cancelAnimationFrame(refreshRafId);
      }
    };
  }, []);

  const notifyHomeReveal = useCallback(() => {
    if (hasSignaledRevealRef.current) return;
    hasSignaledRevealRef.current = true;
    revealSubscribersRef.current.forEach((callback) => {
      try {
        callback();
      } catch {
        // Ignore subscriber errors
      }
    });
  }, []);

  const subscribeHomeReveal = useCallback((callback) => {
    if (hasSignaledRevealRef.current) {
      callback();
      return () => {};
    }
    revealSubscribersRef.current.add(callback);
    return () => {
      revealSubscribersRef.current.delete(callback);
    };
  }, []);

  const completeIntro = useCallback(() => {
    isIntroActiveRef.current = false;
    notifyHomeReveal();
    setIsIntroActive(false);
  }, [notifyHomeReveal]);

  const shouldWaitForIntro = useCallback(() => isIntroActiveRef.current, []);

  const registerNavbarElement = useCallback((el) => {
    navbarElRef.current = el;
  }, []);

  const getNavbarElement = useCallback(() => navbarElRef.current, []);

  const shouldCoordinateNavbarWithHome = useCallback(
    () =>
      isInitialHomeBootRef.current &&
      !hasPlayedRef.current &&
      !prefersReducedMotion(),
    []
  );

  const shouldPlayStandaloneNavbar = useCallback(
    () =>
      !isInitialHomeBootRef.current &&
      !navbarPlayedRef.current &&
      !prefersReducedMotion(),
    []
  );

  const markNavbarPlayed = useCallback(() => {
    navbarPlayedRef.current = true;
  }, []);

  const shouldPlayHomeEntrance = useCallback(
    () => !hasPlayedRef.current && !prefersReducedMotion(),
    []
  );

  const markHomeEntrancePlayed = useCallback(() => {
    hasPlayedRef.current = true;
    navbarPlayedRef.current = true;
    setSessionFlag();
  }, []);

  return (
    <EntranceContext.Provider
      value={{
        isIntroActive,
        shouldWaitForIntro,
        waitForHomeAssets,
        notifyHomeReveal,
        subscribeHomeReveal,
        completeIntro,
        registerNavbarElement,
        getNavbarElement,
        shouldCoordinateNavbarWithHome,
        shouldPlayStandaloneNavbar,
        markNavbarPlayed,
        shouldPlayHomeEntrance,
        markHomeEntrancePlayed,
      }}
    >
      {children}
    </EntranceContext.Provider>
  );
};

export const useEntrance = () => {
  const context = useContext(EntranceContext);
  if (!context) {
    throw new Error('useEntrance must be used within an EntranceProvider');
  }
  return context;
};

export default EntranceContext;
