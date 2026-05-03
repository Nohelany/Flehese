/**
 * api.js
 *
 * Este archivo expone al frontend un objeto global "api".
 * Antes usaban mockService. Ahora vamos a usar backend real.
 */

(function () {
  if (!window.backendService) {
    throw new Error("backendService no está cargado.");
  }
  window.api = window.backendService;
})();