'use strict';

/* =========================================================
   TWINCH — LANDING
   ========================================================= */

(() => {
  /* =========================================================
     TIMING
     ========================================================= */

  const START_DELAY_MS = 2200;

  const HEART_ANIMATION_MS = 2400;
  const HEART_SETTLE_DELAY_MS = 520;
  const HEART_HOLD_MS = 2000;
  const HEART_BLINK_MS = 100;
  const HEART_POST_BLINK_MS = 200;
  const SPLIT_EXIT_MS = 1100;

  /* =========================================================
     HEART ASSETS
     ========================================================= */

  const HEART_OPEN_SRC = '/assets/logo/twinch-quote.png';
  const HEART_CLOSED_SRC = '/assets/logo/twinch-quote-2.png';

  /* =========================================================
     ELEMENTS
     ========================================================= */

  const intro = document.getElementById('intro');
  const heartStage = document.getElementById('introHeartStage');
  const heartWhite = document.getElementById('introHeartWhite');
  const app = document.getElementById('twinchApp');

  if (
    !intro ||
    !heartStage ||
    !heartWhite ||
    !app
  ) {
    return;
  }

  /* =========================================================
     STATE
     ========================================================= */

  let destroyed = false;

  const timers = new Set();

  /* =========================================================
     HEART PRELOAD
     ========================================================= */

  const heartOpenImage = new Image();
  const heartClosedImage = new Image();

  heartOpenImage.src = HEART_OPEN_SRC;
  heartClosedImage.src = HEART_CLOSED_SRC;

  const heartAssetsReady = Promise.all([
    heartOpenImage.decode(),
    heartClosedImage.decode()
  ]).then(() => true).catch(() => false);

  /* =========================================================
     TIMER HELPERS
     ========================================================= */

  const wait = (delay) =>
    new Promise((resolve) => {
      if (destroyed) {
        resolve();
        return;
      }

      const timer = window.setTimeout(() => {
        timers.delete(timer);
        resolve();
      }, delay);

      timers.add(timer);
    });

  const clearTimers = () => {
    timers.forEach((timer) => {
      window.clearTimeout(timer);
    });

    timers.clear();
  };

  const nextFrame = () =>
    new Promise((resolve) => {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(resolve);
      });
    });

  /* =========================================================
     RESET
     ========================================================= */

  const resetHeart = () => {
    heartStage.classList.remove(
      'is-visible',
      'is-entering',
      'is-settled',
      'is-exiting',
      'is-hidden'
    );

    heartWhite.src = HEART_OPEN_SRC;
  };

  /* =========================================================
     HEART BLINK
     ========================================================= */

  const blinkHeart = async () => {
    if (destroyed) {
      return;
    }

    const assetsReady = await heartAssetsReady;

    if (destroyed || !assetsReady) {
      return;
    }

    heartWhite.src = HEART_CLOSED_SRC;

    await nextFrame();

    if (destroyed) {
      return;
    }

    await wait(HEART_BLINK_MS);

    if (destroyed) {
      return;
    }

    heartWhite.src = HEART_OPEN_SRC;

    await nextFrame();

    if (destroyed) {
      return;
    }
  };

  /* =========================================================
     HEART
     ========================================================= */

  const showHeart = async () => {
    resetHeart();

    heartStage.classList.add('is-visible');

    await nextFrame();

    if (destroyed) {
      return;
    }

    heartStage.classList.add('is-entering');

    await wait(HEART_ANIMATION_MS);

    if (destroyed) {
      return;
    }

    heartStage.classList.remove('is-entering');
    heartStage.classList.add('is-settled');

    await nextFrame();

    if (destroyed) {
      return;
    }

    await wait(HEART_SETTLE_DELAY_MS);

    if (destroyed) {
      return;
    }

    /* FIRST BLINK */

    await blinkHeart();

    if (destroyed) {
      return;
    }

    await wait(HEART_HOLD_MS);

    if (destroyed) {
      return;
    }

    /* SECOND BLINK */

    await blinkHeart();

    if (destroyed) {
      return;
    }

    await wait(HEART_POST_BLINK_MS);

    if (destroyed) {
      return;
    }

    heartStage.classList.add('is-exiting');

    await wait(SPLIT_EXIT_MS);
  };

  /* =========================================================
     ENTER APPLICATION
     ========================================================= */

  const enterApplication = async () => {
    if (destroyed) {
      return;
    }

    document.documentElement.classList.add('is-entered');

    const themeColor = document.querySelector(
      'meta[name="theme-color"]'
    );

    if (themeColor) {
      themeColor.setAttribute('content', '#121315');
    }

    app.hidden = false;
    intro.style.display = 'none';

    await nextFrame();
  };

  /* =========================================================
     RUN
     ========================================================= */

  const run = async () => {
    await wait(START_DELAY_MS);

    if (destroyed) {
      return;
    }

    await showHeart();

    if (destroyed) {
      return;
    }

    await enterApplication();
  };

  /* =========================================================
     START
     ========================================================= */

  resetHeart();
  run();

  /* =========================================================
     CLEANUP
     ========================================================= */

  window.addEventListener(
    'pagehide',
    () => {
      destroyed = true;

      clearTimers();
    },
    { once: true }
  );
})();
