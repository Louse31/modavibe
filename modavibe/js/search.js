/* ============================================================
   MODAVIBE — search.js  (página de resultados busqueda.html)
   ============================================================ */
(() => {
  let results = [], sort = 'relevante', q = '';

  function applySort(list) {
    const l = list.slice();
    switch (sort) {
      case 'precio-asc': l.sort((a, b) => a.precio - b.precio); break;
      case 'precio-desc': l.sort((a, b) => b.precio - a.precio); break;
      case 'rating': l.sort((a, b) => b.rating - a.rating); break;
      default: l.sort((a, b) => (b.destacado - a.destacado) || (b.rating - a.rating));
    }
    return l;
  }

  function render() {
    const grid = UI.qs('#searchGrid');
    const list = applySort(results);
    UI.qs('#searchCount').innerHTML = `<b>${list.length}</b> resultado(s) para "${q}"`;
    if (!list.length) {
      grid.innerHTML = `<div class="no-results"><div class="big">Sin resultados</div><p>No encontramos productos para "${q}". Prueba con otro término.</p></div>`;
      return;
    }
    grid.innerHTML = list.map(p => UI.productCardHTML(p)).join('');
    UI.bindCardEvents(grid);
    if (window.gsap) gsap.from('#searchGrid .product-card', { y: 40, opacity: 0, duration: .6, stagger: .05, ease: 'power3.out' });
  }

  window.initSearchPage = function () {
    q = (UI.params.get('q') || '').trim();
    UI.qs('#searchTitle').innerHTML = q ? `Resultados: <em style="font-family:'Playfair Display',serif;font-style:italic;color:var(--gold)">${q}</em>` : 'Búsqueda';
    results = q ? Store.search(q) : [];
    UI.qs('#sortSelect').addEventListener('change', e => { sort = e.target.value; render(); });
    render();
  };
})();
