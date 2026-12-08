/**
 * Cross-browser Fullscreen API helpers that fail gracefully on unsupported
 * browsers or when browser security blocks non-user-initiated requests.
 */

export const getFullscreenElement = () => {
  if (typeof document === 'undefined') return null;
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement ||
    null
  );
};

export const isFullscreenSupported = () => {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  if (!root) return false;

  const hasRequestMethod =
    typeof root.requestFullscreen === 'function' ||
    typeof root.webkitRequestFullscreen === 'function' ||
    typeof root.mozRequestFullScreen === 'function' ||
    typeof root.msRequestFullscreen === 'function';

  if (!hasRequestMethod) return false;

  if (typeof document.fullscreenEnabled === 'boolean') {
    return document.fullscreenEnabled;
  }
  if (typeof document.webkitFullscreenEnabled === 'boolean') {
    return document.webkitFullscreenEnabled;
  }
  if (typeof document.mozFullScreenEnabled === 'boolean') {
    return document.mozFullScreenEnabled;
  }
  if (typeof document.msFullscreenEnabled === 'boolean') {
    return document.msFullscreenEnabled;
  }

  return true;
};

export const isStandaloneDisplayMode = () => {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  } catch {
    return false;
  }
};

/**
 * Attempts to enter immersive fullscreen on the document root, hiding browser
 * navigation UI where supported. Never throws or surfaces errors.
 */
export const requestImmersiveFullscreen = async () => {
  if (!isFullscreenSupported() || isStandaloneDisplayMode()) {
    return false;
  }

  if (getFullscreenElement()) {
    return true;
  }

  const root = document.documentElement;

  try {
    if (typeof root.requestFullscreen === 'function') {
      await root.requestFullscreen({ navigationUI: 'hide' });
      return Boolean(getFullscreenElement());
    }

    if (typeof root.webkitRequestFullscreen === 'function') {
      const result = root.webkitRequestFullscreen();
      if (result && typeof result.then === 'function') {
        await result;
      }
      return Boolean(getFullscreenElement());
    }

    if (typeof root.mozRequestFullScreen === 'function') {
      await root.mozRequestFullScreen();
      return Boolean(getFullscreenElement());
    }

    if (typeof root.msRequestFullscreen === 'function') {
      await root.msRequestFullscreen();
      return Boolean(getFullscreenElement());
    }
  } catch {
    return false;
  }

  return false;
};
