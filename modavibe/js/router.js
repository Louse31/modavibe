/* ============================================================
   MODAVIBE — router.js
   Utilidades de navegación con transición fade entre páginas.
   Las transiciones principales las gestiona ui.js (initPageTransitions);
   este módulo expone helpers reutilizables y maneja el fade-in al cargar.
   ============================================================ */
(() => {
  // fade-in al cargar (por si la página llega con opacidad 0)
  window.addEventListener('pageshow', () => { document.body.style.opacity = '1'; });

  const Router = {
    /** Navega con transición fade-out. */
    go(url, delay = 300) {
      document.body.style.opacity = '0';
      setTimeout(() => location.href = url, delay);
    },
    /** Lee un parámetro de la URL actual. */
    param(key) { return new URLSearchParams(location.search).get(key); },
    /** Actualiza la URL sin recargar. */
    setParams(obj, replace = true) {
      const u = new URLSearchParams(location.search);
      Object.entries(obj).forEach(([k, v]) => { v == null || v === '' ? u.delete(k) : u.set(k, v); });
      const qs = u.toString();
      const url = location.pathname + (qs ? '?' + qs : '');
      replace ? history.replaceState(null, '', url) : history.pushState(null, '', url);
    }
  };

  window.Router = Router;
})();
