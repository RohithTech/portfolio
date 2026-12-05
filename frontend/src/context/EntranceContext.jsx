import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { prefersReducedMotion } from '../utils/gsapAnimations';
import { preloadHomeAssets } from '../utils/preloadAssets';

const ENTRANCE_SESSION_KEY = 'portfolio_home_entrance_played';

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
