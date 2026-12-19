/* ==========================================================================
   PEDIDOS FLASH NIRGUA — CONTROLADOR AISLADO DEL SPLASH SCREEN
   Ritmo pausado estilo Ridery. Sin dependencias ni cambios a app.js.
   ========================================================================== */
(function () {
  'use strict';

  var SPLASH_ID = 'pf-splash';
  var MIN_VISIBLE_MS = 3000;
  var MAX_WAIT_MS = 5200;
  var REDUCED_VISIBLE_MS = 1000;
  var EXIT_DURATION_MS = 980;
  var REDUCED_EXIT_MS = 380;

  var splash = document.getElementById(SPLASH_ID);
  if (!splash) return;

  var prefersReduced = false;
  try {
    prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {}

  var bar = splash.querySelector('.pf-splash__bar');
  var logo = splash.querySelector('.pf-splash__logo');
  var startTime = performance.now ? performance.now() : Date.now();
  var exiting = false;
  var removed = false;
  var minDone = false;
  var appReady = false;
  var safetyTimer = null;
  var removeTimer = null;

  function now() {
    return performance.now ? performance.now() : Date.now();
  }

  function setProgress(value) {
    if (!bar) return;
    var clamped = Math.max(0.06, Math.min(1, value));
    bar.style.transform = 'scaleX(' + clamped.toFixed(3) + ')';
  }

  function removeSplash() {
    if (removed) return;
    removed = true;
    if (safetyTimer) clearTimeout(safetyTimer);
    if (removeTimer) clearTimeout(removeTimer);
    if (splash && splash.parentNode) {
      splash.parentNode.removeChild(splash);
    }
    try {
      document.dispatchEvent(new CustomEvent('pf:splash:done'));
    } catch (_) {}
  }

  function triggerExit() {
    if (exiting || removed) return;
    exiting = true;
    if (safetyTimer) clearTimeout(safetyTimer);

    setProgress(1);

    // Pausa breve y elegante al completar el 100% antes de abrir la cortina
    var leadDelay = prefersReduced ? 80 : 180;
    setTimeout(function () {
      if (removed) return;
      splash.classList.add('is-exiting');

      var duration = prefersReduced ? REDUCED_EXIT_MS : EXIT_DURATION_MS;
      removeTimer = setTimeout(removeSplash, duration + 80);
    }, leadDelay);
  }

  function tryFinish() {
    if (exiting) return;
    if (minDone && appReady) {
      triggerExit();
    }
  }

  // Avance progresivo y calmado durante los 3 segundos de apertura
  setProgress(0.14);
  if (!prefersReduced) {
    setTimeout(function () { if (!exiting) setProgress(0.38); }, 650);
    setTimeout(function () { if (!exiting) setProgress(0.64); }, 1450);
    setTimeout(function () { if (!exiting) setProgress(0.84); }, 2250);
  } else {
    setProgress(0.6);
  }

  var minDelay = prefersReduced ? REDUCED_VISIBLE_MS : MIN_VISIBLE_MS;
  setTimeout(function () {
    minDone = true;
    if (!exiting && !appReady) {
      setProgress(0.92);
    }
    tryFinish();
  }, minDelay);

  // Espera opcional a que logo.webp termine de decodificarse
  var logoPromise = new Promise(function (resolve) {
    if (!logo) return resolve();
    if (logo.complete) {
      if (typeof logo.decode === 'function') {
        logo.decode().then(resolve, resolve);
      } else {
        resolve();
      }
      return;
    }
    var done = function () { resolve(); };
    logo.addEventListener('load', done, { once: true });
    logo.addEventListener('error', done, { once: true });
    setTimeout(done, 1500);
  });

  // Señal de carga del DOM (sin bloquear por APIs lentas)
  var docPromise = new Promise(function (resolve) {
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      return resolve();
    }
    document.addEventListener('DOMContentLoaded', function () {
      resolve();
    }, { once: true });
  });

  Promise.all([docPromise, logoPromise]).then(function () {
    var raf = window.requestAnimationFrame || function (fn) { setTimeout(fn, 16); };
    raf(function () {
      appReady = true;
      var elapsed = now() - startTime;
      if (elapsed >= minDelay) {
        tryFinish();
      }
    });
  });

  // Tope máximo de seguridad para no congelar nunca en redes lentas
  safetyTimer = setTimeout(function () {
    triggerExit();
  }, MAX_WAIT_MS);
})();
