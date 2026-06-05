/* ============================================================
   MODAVIBE — ui.js
   Núcleo de UI compartido entre todas las páginas.
   Inyecta navbar/footer/drawer/búsqueda, maneja cursor,
   toasts, loader, scroll-top, badge de carrito y card rendering.
   ============================================================ */

const UI = (() => {
  const qs = (s, c = document) => c.querySelector(s);
  const qsa = (s, c = document) => [...c.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);

  /* ---------- TOASTS ---------- */
  let toastWrap;
  function toast(msg, type = "info", ms = 3000) {
    if (!toastWrap) {
      toastWrap = document.createElement("div");
      toastWrap.className = "toast-wrap";
      document.body.appendChild(toastWrap);
    }
    const t = document.createElement("div");
    t.className = `toast ${type}`;
    t.textContent = msg;
    toastWrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => {
      t.classList.remove("show");
      setTimeout(() => t.remove(), 400);
    }, ms);
  }

  /* ---------- CURSOR ---------- */
  function initCursor() {
    if (window.matchMedia("(pointer:coarse)").matches) return;
    let cursor = qs("#cursor"),
      follower = qs("#cursorFollower");
    if (!cursor) {
      cursor = document.createElement("div");
      cursor.id = "cursor";
      cursor.className = "cursor";
      document.body.appendChild(cursor);
    }
    if (!follower) {
      follower = document.createElement("div");
      follower.id = "cursorFollower";
      follower.className = "cursor-follower";
      document.body.appendChild(follower);
    }
    let mx = 0,
      my = 0,
      fx = 0,
      fy = 0;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.transform = `translate(${mx - 6}px,${my - 6}px)`;
    });
    (function loop() {
      fx += (mx - fx) * 0.12;
      fy += (my - fy) * 0.12;
      follower.style.transform = `translate(${fx - 20}px,${fy - 20}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", (e) => {
      if (
        e.target.closest(
          "button,a,.product-card,.cat-card,input,select,textarea",
        )
      ) {
        cursor.style.transform += " scale(2.2)";
        follower.style.opacity = ".4";
      }
    });
    document.addEventListener("mouseout", (e) => {
      if (
        e.target.closest(
          "button,a,.product-card,.cat-card,input,select,textarea",
        )
      ) {
        follower.style.opacity = "1";
      }
    });
  }

  /* ---------- LOADER (solo si existe en la página) ---------- */
  function initLoader(onDone) {
    const loader = qs("#loader");
    if (!loader) {
      document.body.classList.add("loaded");
      onDone && onDone();
      return;
    }
    const fill = qs("#loaderFill"),
      pct = qs("#loaderPct");
    let p = 0,
      finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      clearInterval(iv);
      loader.style.transition = "transform 1s cubic-bezier(.7,0,.2,1)";
      loader.style.transform = "translateY(-100%)";
      document.body.classList.add("loaded");
      setTimeout(() => {
        loader.style.display = "none";
        onDone && onDone();
      }, 1000);
    };

    const iv = setInterval(() => {
      p += Math.random() * 16;
      if (p >= 100) {
        p = 100;
        clearInterval(iv);
      }
      if (fill) fill.style.width = p + "%";
      if (pct) pct.textContent = Math.floor(p) + "%";
      if (p === 100) setTimeout(finish, 250);
    }, 70);

    // Red de seguridad: si algo se atasca, cerrar el loader pase lo que pase.
    setTimeout(finish, 4000);
  }

  /* ---------- NAVBAR (inyectada) ---------- */
  function navHTML(active) {
    const cats = (window.CATEGORIES || [])
      .map((c) => `<a href="tienda.html?cat=${c.slug}">${c.nombre}</a>`)
      .join("");
    const is = (k) => (active === k ? "active" : "");
    return `
    <a href="index.html" class="logo">MODAVIBE</a>
    <ul class="nav-center">
      <li><a href="tienda.html" class="${is("tienda")}">Tienda</a></li>
      <li class="nav-dd"><a href="tienda.html" class="${is("cat")}">Categorías ▾</a>
        <div class="nav-dd-menu">${cats}</div>
      </li>
      <li><a href="tienda.html?filtro=nuevo" class="${is("nuevo")}">Novedades</a></li>
      <li><a href="tienda.html?filtro=descuento" class="${is("ofertas")}">Ofertas</a></li>
    </ul>
    <div class="nav-right">
      <button class="nav-icon" id="navSearch" aria-label="Buscar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3" stroke-linecap="round"/></svg>
      </button>
      <a class="nav-icon" href="cuenta.html" aria-label="Cuenta">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6" stroke-linecap="round"/></svg>
      </a>
      <a class="nav-icon" href="carrito.html" aria-label="Carrito">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 6h15l-1.5 9h-12z" stroke-linejoin="round"/><circle cx="9" cy="20" r="1.4" fill="currentColor"/><circle cx="18" cy="20" r="1.4" fill="currentColor"/><path d="M6 6 5 3H2" stroke-linecap="round"/></svg>
        <span class="cart-badge" id="cartBadge">0</span>
      </a>
      <button class="nav-hamburger" id="navHamburger" aria-label="Menú"><span></span><span></span><span></span></button>
    </div>`;
  }

  function drawerHTML() {
    const cats = (window.CATEGORIES || [])
      .map(
        (c) => `<a href="tienda.html?cat=${c.slug}">${c.icon} ${c.nombre}</a>`,
      )
      .join("");
    return `
    <div class="drawer-backdrop" id="drawerBackdrop"></div>
    <aside class="drawer" id="drawer">
      <div class="drawer-head">
        <span class="logo">MODAVIBE</span>
        <button class="drawer-close" id="drawerClose">×</button>
      </div>
      <ul class="drawer-links">
        <li><a href="tienda.html">Tienda</a></li>
        <li><a href="tienda.html?filtro=nuevo">Novedades</a></li>
        <li><a href="tienda.html?filtro=descuento">Ofertas</a></li>
        <li><a href="carrito.html">Carrito</a></li>
        <li><a href="cuenta.html">Mi Cuenta</a></li>
      </ul>
      <div class="drawer-sub">Categorías</div>
      <ul class="drawer-cats">${cats}</ul>
    </aside>`;
  }

  function footerHTML() {
    return `
    <div class="footer-top">
      <div class="footer-brand">
        <div class="logo">MODAVIBE</div>
        <p class="footer-tagline">Tu destino de moda en República Dominicana. Estilo, calidad y servicio sin igual desde 2020.</p>
      </div>
      <div class="footer-col"><h4>Categorías</h4><ul class="footer-links">
        <li><a href="tienda.html?cat=tenis">Tenis</a></li>
        <li><a href="tienda.html?cat=zapatos">Zapatos</a></li>
        <li><a href="tienda.html?cat=vestidos">Vestidos</a></li>
        <li><a href="tienda.html?cat=chaquetas">Chaquetas</a></li>
        <li><a href="tienda.html?cat=bolsos">Bolsos</a></li>
        <li><a href="tienda.html?cat=sport">Sport</a></li>
      </ul></div>
      <div class="footer-col"><h4>Ayuda</h4><ul class="footer-links">
        <li><a href="#">Cómo comprar</a></li><li><a href="#">Envíos y entregas</a></li>
        <li><a href="#">Devoluciones</a></li><li><a href="#">Tallas y medidas</a></li>
        <li><a href="#">Preguntas frecuentes</a></li>
      </ul></div>
      <div class="footer-col"><h4>Empresa</h4><ul class="footer-links">
        <li><a href="#">Sobre nosotros</a></li><li><a href="#">Sostenibilidad</a></li>
        <li><a href="#">Prensa</a></li><li><a href="#">Trabaja con nosotros</a></li>
        <li><a href="#">Contacto</a></li>
      </ul></div>
    </div>
    <div class="footer-bottom">
      <div class="footer-copy">© 2025 MODAVIBE. Todos los derechos reservados.</div>
      <div class="footer-socials">
        <a href="#">Instagram</a><a href="#">TikTok</a><a href="#">Facebook</a><a href="#">Pinterest</a>
      </div>
    </div>`;
  }

  function searchHTML() {
    const chips = ["Tenis", "Vestidos", "Bolsos", "Ofertas"]
      .map((c) => `<button class="search-chip" data-q="${c}">${c}</button>`)
      .join("");
    return `
    <div class="search-overlay" id="searchOverlay">
      <button class="search-close" id="searchClose">×</button>
      <div class="search-box">
        <div class="search-input-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3" stroke-linecap="round"/></svg>
          <input id="searchInput" placeholder="Buscar productos..." autocomplete="off">
        </div>
        <div class="search-suggestions" id="searchSuggestions">${chips}</div>
      </div>
      <div class="search-results" id="searchResults"></div>
      <button class="search-all" id="searchAll" style="display:none">Ver todos los resultados →</button>
    </div>`;
  }

  /* ---------- Mount navbar/footer/drawer/search ---------- */
  function mountChrome(opts = {}) {
    // navbar
    let nav = qs("#navbar");
    if (!nav) {
      nav = document.createElement("nav");
      nav.id = "navbar";
      document.body.insertBefore(nav, document.body.firstChild);
    }
    nav.innerHTML = navHTML(opts.active);
    if (opts.darkNav) nav.classList.add("dark-nav");

    // footer
    let foot = qs("footer");
    if (!foot && !opts.noFooter) {
      foot = document.createElement("footer");
      document.body.appendChild(foot);
    }
    if (foot) foot.innerHTML = footerHTML();

    // drawer + search
    document.body.insertAdjacentHTML("beforeend", drawerHTML());
    document.body.insertAdjacentHTML("beforeend", searchHTML());

    bindNav();
    bindSearch();
    updateBadge();
  }

  /* ---------- Nav behaviour ---------- */
  function bindNav() {
    const nav = qs("#navbar");
    const onScroll = () =>
      nav.classList.toggle("scrolled", window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const drawer = qs("#drawer"),
      backdrop = qs("#drawerBackdrop");
    const open = () => {
      drawer.classList.add("open");
      backdrop.classList.add("open");
    };
    const close = () => {
      drawer.classList.remove("open");
      backdrop.classList.remove("open");
    };
    qs("#navHamburger")?.addEventListener("click", open);
    qs("#drawerClose")?.addEventListener("click", close);
    backdrop?.addEventListener("click", close);
  }

  /* ---------- Search ---------- */
  function bindSearch() {
    const overlay = qs("#searchOverlay"),
      input = qs("#searchInput");
    const results = qs("#searchResults"),
      allBtn = qs("#searchAll"),
      sugg = qs("#searchSuggestions");
    const open = () => {
      overlay.classList.add("open");
      setTimeout(() => input.focus(), 100);
    };
    const close = () => {
      overlay.classList.remove("open");
      input.value = "";
      results.innerHTML = "";
      allBtn.style.display = "none";
      sugg.style.display = "flex";
    };
    qs("#navSearch")?.addEventListener("click", open);
    qs("#searchClose")?.addEventListener("click", close);
    overlay?.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    const hl = (text, q) => {
      const i = text.toLowerCase().indexOf(q.toLowerCase());
      if (i < 0) return text;
      return (
        text.slice(0, i) +
        "<mark>" +
        text.slice(i, i + q.length) +
        "</mark>" +
        text.slice(i + q.length)
      );
    };

    let timer;
    const run = (q) => {
      q = q.trim();
      if (!q) {
        results.innerHTML = "";
        allBtn.style.display = "none";
        sugg.style.display = "flex";
        return;
      }
      sugg.style.display = "none";
      const found = window.Store.search(q).slice(0, 6);
      if (!found.length) {
        results.innerHTML = `<div class="search-empty">No encontramos productos para "${q}"</div>`;
        allBtn.style.display = "none";
        return;
      }
      results.innerHTML = found
        .map(
          (p) => `
        <a class="sr-item" href="producto.html?id=${p.id}">
          <img src="${p.imagenes[0]}" alt="${p.nombre}" loading="lazy">
          <div><div class="nm">${hl(p.nombre, q)}</div><div class="pr">${formatDOP(p.precio)}</div></div>
        </a>`,
        )
        .join("");
      allBtn.style.display = "inline-block";
      allBtn.onclick = () =>
        (location.href = "busqueda.html?q=" + encodeURIComponent(q));
    };
    input?.addEventListener("input", (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => run(e.target.value), 300);
    });
    input?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && input.value.trim())
        location.href =
          "busqueda.html?q=" + encodeURIComponent(input.value.trim());
    });
    qsa(".search-chip", sugg).forEach((c) =>
      c.addEventListener("click", () => {
        const q = c.dataset.q;
        if (q === "Ofertas") {
          location.href = "tienda.html?filtro=descuento";
          return;
        }
        input.value = q;
        run(q);
      }),
    );
  }

  /* ---------- BADGE ---------- */
  function updateBadge() {
    const badge = qs("#cartBadge");
    if (!badge) return;
    const n = window.Cart ? window.Cart.getCartCount() : 0;
    badge.textContent = n;
    badge.classList.toggle("show", n > 0);
  }
  document.addEventListener("cart:updated", updateBadge);

  /* ---------- SCROLL TOP ---------- */
  function initScrollTop() {
    const btn = document.createElement("button");
    btn.className = "scroll-top";
    btn.innerHTML = "↑";
    btn.setAttribute("aria-label", "Subir");
    document.body.appendChild(btn);
    window.addEventListener(
      "scroll",
      () => btn.classList.toggle("show", window.scrollY > 400),
      { passive: true },
    );
    btn.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" }),
    );
  }

  /* ---------- PAGE TRANSITIONS (fade out on internal nav) ---------- */
  function initPageTransitions() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        a.target === "_blank" ||
        href.startsWith("mailto") ||
        href.startsWith("tel")
      )
        return;
      if (a.closest(".search-overlay")) return; // dejar navegar directo
      e.preventDefault();
      document.body.style.opacity = "0";
      setTimeout(() => (location.href = href), 300);
    });
  }

  /* ---------- CARD RENDERER (compartido) ---------- */
  function productCardHTML(p) {
    const sale = !!p.descuento;
    const out = window.Store.stockOf(p) <= 0;
    const badge = out
      ? `<span class="product-badge-out">Agotado</span>`
      : sale
        ? `<span class="product-badge-sale">−${p.descuento}%</span>`
        : p.nuevo
          ? `<span class="product-badge-new">Nuevo</span>`
          : "";
    const fav = window.Wishlist?.has(p.id) ? "active" : "";
    const stars =
      "★".repeat(Math.round(p.rating)) + "☆".repeat(5 - Math.round(p.rating));
    const oldPrice = sale
      ? `<span class="pc-price-old">${formatDOP(p.precioAnterior)}</span>`
      : "";
    const img2 = p.imagenes[1] || p.imagenes[0];
    return `
    <a class="product-card" href="producto.html?id=${p.id}" data-id="${p.id}">
      ${badge}
      <button class="pc-wish ${fav}" data-wish="${p.id}" aria-label="Favorito">♡</button>
      <div class="pc-media">
        <img class="pc-img primary" src="${p.imagenes[0]}" alt="${p.nombre}" loading="lazy">
        <img class="pc-img secondary" src="${img2}" alt="" loading="lazy">
      </div>
      <div class="product-card-info">
        <div class="product-card-category">${cap(p.categoria)}</div>
        <div class="product-card-name">${p.nombre}</div>
        <div class="pc-price-row"><span class="product-card-price">${formatDOP(p.precio)}</span>${oldPrice}</div>
        <div class="pc-rating"><span class="stars">${stars}</span> ${p.rating} (${p.reseñas})</div>
      </div>
      ${
        out
          ? ""
          : `<button class="product-quick-add" data-add="${p.id}">+ Agregar al carrito</button>
      <div class="pc-size-pop" data-pop="${p.id}">
        <span class="lbl">Elige tu talla</span>
        <div class="pc-size-grid">${p.tallas.map((t) => `<button data-size="${t}">${t}</button>`).join("")}</div>
      </div>`
      }
    </a>`;
  }

  function bindCardEvents(root = document) {
    // wishlist
    qsa("[data-wish]", root).forEach((btn) => {
      if (btn._b) return;
      btn._b = true;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const active = window.Wishlist.toggle(btn.dataset.wish);
        btn.classList.toggle("active", active);
      });
    });
    // quick add → abre selector de talla
    qsa("[data-add]", root).forEach((btn) => {
      if (btn._b) return;
      btn._b = true;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = btn.closest(".product-card");
        const pop = qs(`[data-pop="${btn.dataset.add}"]`, card);
        if (pop) pop.classList.add("open");
      });
    });
    // selección de talla → add al carrito
    qsa(".pc-size-pop", root).forEach((pop) => {
      if (pop._b) return;
      pop._b = true;
      qsa("[data-size]", pop).forEach((sb) =>
        sb.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const id = pop.dataset.pop;
          const p = window.Store.byId(id);
          const color = p.colores[0].nombre;
          window.Cart.addToCart(id, sb.dataset.size, color, 1);
          pop.classList.remove("open");
        }),
      );
    });
  }

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- INIT global ---------- */
  function init(opts = {}) {
    initCursor();
    mountChrome(opts);
    initScrollTop();
    initPageTransitions();
    initLoader(async () => {
      // Esperar a que los productos lleguen del backend antes de seguir
      if (window.Store && typeof Store.ready === "function") {
        await Store.ready();
      }
      if (opts.onReady) opts.onReady();
    });
  }

  return {
    init,
    toast,
    productCardHTML,
    bindCardEvents,
    updateBadge,
    params,
    qs,
    qsa,
    cap,
  };
})();

window.UI = UI;
