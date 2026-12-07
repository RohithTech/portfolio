import { airplaneImg, birdImg, devspaceLogo, heroBg, heroBgDark, natureIntroBg, portraitImg } from '../assets';

const REQUIRED_FONT_SPECS = [
  '700 48px "Oswald"',
  '500 16px "Karla"',
  '700 24px "Karla"',
  '600 16px "Plus Jakarta Sans"',
];

/**
 * Preloads and decodes an image URL, resolving gracefully even if the load fails.
 */
export const preloadImage = (src) =>
  new Promise((resolve) => {
    if (!src || typeof Image === 'undefined') {
      resolve();
      return;
    }

    const img = new Image();
    img.decoding = 'async';

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = src;

    if (img.complete) {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    }
  });

/**
 * Waits for critical local and web fonts to be ready before measuring or animating text.
 */
export const preloadFonts = async (fontSpecs = REQUIRED_FONT_SPECS) => {
  if (typeof document === 'undefined' || !document.fonts) {
    return;
  }

  try {
    await Promise.allSettled([
      document.fonts.ready,
      ...fontSpecs.map((spec) => document.fonts.load(spec)),
    ]);
  } catch {
    // Ignore font loading errors so offline/blocked CDNs never stall rendering
  }
};

export const preloadIntroNatureAsset = () => preloadImage(natureIntroBg);

/**
 * Preloads essential home hero assets (backgrounds, portrait, flight/bird sprites, fonts)
 * bounded by a safety timeout so the entrance never stalls on slow connections.
 */
export const preloadHomeAssets = ({ isDark = false, timeoutMs = 2400 } = {}) => {
  const primaryBg = isDark ? heroBgDark : heroBg;
  const secondaryBg = isDark ? heroBg : heroBgDark;

  const assetPromises = [
    preloadImage(natureIntroBg),
    preloadImage(devspaceLogo),
    preloadImage(primaryBg),
    preloadImage(portraitImg),
    preloadImage(airplaneImg),
    ...(isDark ? [] : [preloadImage(birdImg)]),
    preloadImage(secondaryBg),
    preloadFonts(),
  ];

  const allReady = Promise.allSettled(assetPromises);
  const timeoutGuard = new Promise((resolve) => {
    window.setTimeout(resolve, timeoutMs);
  });

  return Promise.race([allReady, timeoutGuard]);
};
