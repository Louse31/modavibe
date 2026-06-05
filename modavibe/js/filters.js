/* ============================================================
   MODAVIBE — filters.js  (catálogo tienda)
   ============================================================ */
(() => {
  const { qs, qsa, params } = UI;
  const PER_PAGE = 9;

  const state = {
    cats: new Set(),
    sizes: new Set(),
    colors: new Set(),
    flags: new Set(),     // nuevo | descuento | envioGratis
    minRating: 0,
    priceMin: 0,
    priceMax: 15000,
    sort: 'relevante',
    view: 'grid',
    shown: PER_PAGE,
    query: ''
  };

  /* ---------- leer URL ---------- */
  function readURL() {
    if (params.get('cat')) state.cats.add(params.get('cat'));
    const f = params.get('filtro');
    if (f === 'nuevo') state.flags.add('nuevo');
    if (f === 'descuento') state.flags.add('descuento');
    if (params.get('q')) state.query = params.get('q');
  }

  /* ---------- escribir URL (sin recargar) ---------- */
  function writeURL() {
    const u = new URLSearchParams();
    if (state.cats.size === 1) u.set('cat', [...state.cats][0]);
    if (state.flags.has('nuevo')) u.set('filtro', 'nuevo');
    else if (state.flags.has('descuento')) u.set('filtro', 'descuento');
    if (state.query) u.set('q', state.query);
    const qstr = u.toString();
    history.replaceState(null, '', location.pathname + (qstr ? '?' + qstr : ''));
  }

  /* ---------- aplicar filtros ---------- */
  function filtered() {
    let list = state.query ? Store.search(state.query) : Store.all();
    if (state.cats.size) list = list.filter(p => state.cats.has(p.categoria));
    if (state.sizes.size) list = list.filter(p => p.tallas.some(t => state.sizes.has(t)));
    if (state.colors.size) list = list.filter(p => p.colores.some(c => state.colors.has(c.nombre)));
    if (state.flags.has('nuevo')) list = list.filter(p => p.nuevo);
    if (state.flags.has('descuento')) list = list.filter(p => p.descuento);
    if (state.flags.has('envioGratis')) list = list.filter(p => p.envioGratis);
    if (state.minRating) list = list.filter(p => p.rating >= state.minRating);
    list = list.filter(p => p.precio >= state.priceMin && p.precio <= state.priceMax);

    switch (state.sort) {
      case 'precio-asc': list.sort((a, b) => a.precio - b.precio); break;
      case 'precio-desc': list.sort((a, b) => b.precio - a.precio); break;
      case 'nuevos': list.sort((a, b) => (b.nuevo - a.nuevo) || (b.rating - a.rating)); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      default: list.sort((a, b) => (b.destacado - a.destacado) || (b.rating - a.rating));
    }
    return list;
  }

  /* ---------- render ---------- */
  function render() {
    const list = filtered();
    const grid = qs('#shopGrid');
    const slice = list.slice(0, state.shown);

    if (!list.length) {
      grid.innerHTML = `<div class="no-results"><div class="big">Sin resultados</div><p>Prueba ajustando los filtros o explora otra categoría.</p></div>`;
    } else {
      grid.innerHTML = slice.map(p => UI.productCardHTML(p)).join('');
      UI.bindCardEvents(grid);
    }
    grid.classList.toggle('list-view', state.view === 'list');

    qs('#shopCount').innerHTML = `Mostrando <b>${slice.length}</b> de <b>${list.length}</b> productos`;
    const more = qs('#loadMore');
    more.style.display = (slice.length < list.length) ? 'inline-block' : 'none';

    // título dinámico
    const title = qs('#shopTitle'), crumb = qs('#shopCrumb');
    if (state.query) { title.innerHTML = `Resultados: <em>${state.query}</em>`; crumb.textContent = 'Búsqueda'; }
    else if (state.cats.size === 1) { const c = CATEGORIES.find(x => x.slug === [...state.cats][0]); title.innerHTML = c ? c.nombre : 'Tienda'; crumb.textContent = c ? c.nombre : 'Tienda'; }
    else if (state.flags.has('nuevo')) { title.innerHTML = `Novedades`; crumb.textContent = 'Novedades'; }
    else if (state.flags.has('descuento')) { title.innerHTML = `Ofertas`; crumb.textContent = 'Ofertas'; }
    else { title.innerHTML = `Toda la <em>Tienda</em>`; crumb.textContent = 'Tienda'; }

    writeURL();
  }

  /* ---------- construir sidebar ---------- */
  function buildSidebar() {
    // categorías con count
    qs('#fCats').innerHTML = CATEGORIES.map(c => {
      const n = Store.byCategory(c.slug).length;
      const chk = state.cats.has(c.slug) ? 'checked' : '';
      return `<label class="filter-check"><input type="checkbox" data-cat="${c.slug}" ${chk}>${c.nombre}<span class="cnt">${n}</span></label>`;
    }).join('');

    // tallas únicas
    const sizes = [...new Set(Store.all().flatMap(p => p.tallas))].sort((a, b) => (parseInt(a) || 99) - (parseInt(b) || 99));
    qs('#fSizes').innerHTML = sizes.map(s => `<button class="size-chip" data-size="${s}">${s}</button>`).join('');

    // colores únicos
    const colorMap = {};
    Store.all().forEach(p => p.colores.forEach(c => colorMap[c.nombre] = c.hex));
    qs('#fColors').innerHTML = Object.entries(colorMap).map(([n, h]) =>
      `<button class="color-chip" data-color="${n}" style="background:${h}" title="${n}"></button>`).join('');

    bindSidebar();
  }

  function bindSidebar() {
    qsa('[data-cat]').forEach(cb => cb.addEventListener('change', () => {
      cb.checked ? state.cats.add(cb.dataset.cat) : state.cats.delete(cb.dataset.cat);
      state.shown = PER_PAGE; render();
    }));
    qsa('.size-chip').forEach(b => b.addEventListener('click', () => {
      b.classList.toggle('on');
      b.classList.contains('on') ? state.sizes.add(b.dataset.size) : state.sizes.delete(b.dataset.size);
      state.shown = PER_PAGE; render();
    }));
    qsa('.color-chip').forEach(b => b.addEventListener('click', () => {
      b.classList.toggle('on');
      b.classList.contains('on') ? state.colors.add(b.dataset.color) : state.colors.delete(b.dataset.color);
      state.shown = PER_PAGE; render();
    }));
    qsa('[data-flag]').forEach(cb => cb.addEventListener('change', () => {
      cb.checked ? state.flags.add(cb.dataset.flag) : state.flags.delete(cb.dataset.flag);
      state.shown = PER_PAGE; render();
    }));
    qsa('.stars-filter span').forEach((s, i) => s.addEventListener('click', () => {
      const val = i + 1;
      state.minRating = (state.minRating === val) ? 0 : val;
      qsa('.stars-filter span').forEach((x, j) => x.classList.toggle('on', j < state.minRating));
      state.shown = PER_PAGE; render();
    }));

    // price range dual
    const rMin = qs('#rangeMin'), rMax = qs('#rangeMax');
    const updRange = () => {
      let a = +rMin.value, b = +rMax.value;
      if (a > b) { [a, b] = [b, a]; }
      state.priceMin = a; state.priceMax = b;
      qs('#priceLo').textContent = formatDOP(a);
      qs('#priceHi').textContent = formatDOP(b);
      const fill = qs('#rangeFill');
      fill.style.left = (a / 15000 * 100) + '%';
      fill.style.right = (100 - b / 15000 * 100) + '%';
      state.shown = PER_PAGE; render();
    };
    rMin.addEventListener('input', updRange);
    rMax.addEventListener('input', updRange);
    updRange();

    qs('#clearFilters').addEventListener('click', () => {
      state.cats.clear(); state.sizes.clear(); state.colors.clear(); state.flags.clear();
      state.minRating = 0; state.query = ''; state.priceMin = 0; state.priceMax = 15000; state.shown = PER_PAGE;
      qsa('[data-cat],[data-flag]').forEach(c => c.checked = false);
      qsa('.size-chip,.color-chip,.stars-filter span').forEach(x => x.classList.remove('on'));
      rMin.value = 0; rMax.value = 15000; updRange();
    });
  }

  /* ---------- toolbar ---------- */
  function bindToolbar() {
    qs('#sortSelect').addEventListener('change', e => { state.sort = e.target.value; render(); });
    qs('#viewGrid').addEventListener('click', () => { state.view = 'grid'; qs('#viewGrid').classList.add('on'); qs('#viewList').classList.remove('on'); render(); });
    qs('#viewList').addEventListener('click', () => { state.view = 'list'; qs('#viewList').classList.add('on'); qs('#viewGrid').classList.remove('on'); render(); });
    qs('#loadMore').addEventListener('click', () => { state.shown += PER_PAGE; render(); });

    // mobile sidebar
    const sb = qs('#shopSidebar');
    qs('#filterMobileBtn').addEventListener('click', () => sb.classList.add('open'));
    qs('#sidebarClose').addEventListener('click', () => sb.classList.remove('open'));
  }

  /* ---------- init ---------- */
  window.initShop = function () {
    readURL();
    buildSidebar();
    bindToolbar();
    // marcar flags activos en checkboxes
    state.flags.forEach(f => { const cb = qs(`[data-flag="${f}"]`); if (cb) cb.checked = true; });
    render();
    if (window.gsap) {
      gsap.from('#shopGrid .product-card', { y: 40, opacity: 0, duration: .6, stagger: .05, ease: 'power3.out' });
    }
  };
})();
