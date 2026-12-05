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
  const HEART_BLINK_MS = 50;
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
  let heartAssetsReady = false;

  const timers = new Set();

  /* =========================================================
     HEART BLINK LAYER
     ========================================================= */

  const heartBlink = document.createElement('img');

  heartBlink.className = 'intro__heart intro__heart--blink';
  heartBlink.alt = '';
  heartBlink.draggable = false;
  heartBlink.loading = 'eager';
  heartBlink.decoding = 'async';
  heartBlink.setAttribute('aria-hidden', 'true');

  heartStage.appendChild(heartBlink);

  /* =========================================================
     HEART PRELOAD
     ========================================================= */

  heartWhite.loading = 'eager';
  heartWhite.src = HEART_OPEN_SRC;
  heartBlink.src = HEART_CLOSED_SRC;

  Promise.all([
    heartWhite.decode(),
    heartBlink.decode()
  ]).then(() => {
    heartAssetsReady = true;
  }).catch(() => {
    heartAssetsReady = false;
  });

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
      'is-blinking',
      'is-exiting',
      'is-hidden'
    );
  };

  /* =========================================================
     HEART BLINK ENGINE
     ========================================================= */

  const blinkHeart = async () => {
    if (destroyed || !heartAssetsReady) {
      return;
    }

    heartStage.classList.add('is-blinking');

    await wait(HEART_BLINK_MS);

    heartStage.classList.remove('is-blinking');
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

      heartStage.classList.remove('is-blinking');
    },
    { once: true }
  );
})();
