/* ============================================================
   MODAVIBE — cart.js
   Carrito, wishlist, códigos promocionales y totales.
   Persistencia en localStorage. Emite 'cart:updated' / 'wishlist:updated'.
   ============================================================ */

const CART_KEY = 'modavibe_cart';
const WISH_KEY = 'modavibe_wishlist';
const PROMO_KEY = 'modavibe_promo';

const PROMO_CODES = {
  'MODAVIBE15': { tipo: 'pct', valor: 15, label: '−15%' },
  'BIENVENIDO10': { tipo: 'pct', valor: 10, label: '−10%' }
};

const TAX_RATE = 0.18;            // ITBIS 18%
const FREE_SHIPPING_MIN = 3000;   // envío gratis sobre este subtotal
const SHIPPING_FLAT = 200;        // envío estándar

/* ---------------- util storage ---------------- */
function _read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function _write(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
}
function _lineKey(id, talla, color) { return `${id}__${talla}__${color}`; }

/* ============================================================
   CARRITO
   ============================================================ */
const Cart = {
  getCart() { return _read(CART_KEY, []); },

  _save(items) {
    _write(CART_KEY, items);
    document.dispatchEvent(new CustomEvent('cart:updated', { detail: { items } }));
  },

  addToCart(productId, talla, color, cantidad = 1) {
    const p = window.Store.byId(productId);
    if (!p) return { ok: false, msg: 'Producto no encontrado' };

    const colorObj = (p.colores || []).find(c => c.nombre === color) || p.colores?.[0];
    const stock = colorObj ? colorObj.stock : 99;
    if (stock <= 0) return { ok: false, msg: 'Sin stock disponible' };

    const items = this.getCart();
    const key = _lineKey(productId, talla, color);
    const existing = items.find(i => i.key === key);
    const yaEnCarrito = existing ? existing.cantidad : 0;

    if (yaEnCarrito + cantidad > stock) {
      return { ok: false, msg: `Stock insuficiente (máx. ${stock})` };
    }

    if (existing) {
      existing.cantidad += cantidad;
    } else {
      items.push({
        key, id: productId, nombre: p.nombre, categoria: p.categoria,
        precio: p.precio, imagen: p.imagenes?.[0] || '', talla, color,
        cantidad, stock, envioGratis: p.envioGratis
      });
    }
    this._save(items);

    if (window.UI?.toast) {
      window.UI.toast('✓ Producto agregado al carrito', 'success');
      if (stock - (yaEnCarrito + cantidad) > 0 && stock - (yaEnCarrito + cantidad) < 3) {
        setTimeout(() => window.UI.toast(`! Stock limitado: quedan ${stock - (yaEnCarrito + cantidad)}`, 'warn'), 400);
      }
    }
    return { ok: true };
  },

  removeFromCart(id, talla, color) {
    const key = _lineKey(id, talla, color);
    this._save(this.getCart().filter(i => i.key !== key));
  },

  updateQuantity(id, talla, color, nuevaCantidad) {
    const key = _lineKey(id, talla, color);
    const items = this.getCart();
    const it = items.find(i => i.key === key);
    if (!it) return;
    nuevaCantidad = Math.max(1, Math.min(nuevaCantidad, it.stock));
    it.cantidad = nuevaCantidad;
    this._save(items);
  },

  clearCart() { this._save([]); this.clearPromo(); },

  getCartCount() { return this.getCart().reduce((s, i) => s + i.cantidad, 0); },

  getCartSubtotal() { return this.getCart().reduce((s, i) => s + i.precio * i.cantidad, 0); },

  /* ----- promo ----- */
  applyPromoCode(codigo) {
    const code = (codigo || '').toUpperCase().trim();
    if (!PROMO_CODES[code]) return { ok: false, msg: 'Código no válido' };
    _write(PROMO_KEY, code);
    document.dispatchEvent(new CustomEvent('cart:updated', { detail: { items: this.getCart() } }));
    return { ok: true, code, ...PROMO_CODES[code] };
  },
  getPromo() {
    const code = _read(PROMO_KEY, null);
    return code && PROMO_CODES[code] ? { code, ...PROMO_CODES[code] } : null;
  },
  clearPromo() { localStorage.removeItem(PROMO_KEY); },

  getDiscount() {
    const promo = this.getPromo();
    if (!promo) return 0;
    if (promo.tipo === 'pct') return Math.round(this.getCartSubtotal() * promo.valor / 100);
    return 0;
  },

  /* ----- shipping & tax ----- */
  getShipping(metodo) {
    const sub = this.getCartSubtotal() - this.getDiscount();
    if (metodo === 'express') return 450;
    if (metodo === 'pickup') return 0;
    // estándar (default)
    return sub >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FLAT;
  },

  getTax() {
    const base = this.getCartSubtotal() - this.getDiscount();
    return Math.round(Math.max(0, base) * TAX_RATE);
  },

  getCartTotal(metodo) {
    return Math.max(0, this.getCartSubtotal() - this.getDiscount())
      + this.getTax() + this.getShipping(metodo);
  }
};

/* ============================================================
   WISHLIST
   ============================================================ */
const Wishlist = {
  get() { return _read(WISH_KEY, []); },
  has(id) { return this.get().includes(id); },
  toggle(id) {
    let list = this.get();
    let added;
    if (list.includes(id)) { list = list.filter(x => x !== id); added = false; }
    else { list.push(id); added = true; }
    _write(WISH_KEY, list);
    document.dispatchEvent(new CustomEvent('wishlist:updated', { detail: { list } }));
    if (window.UI?.toast) window.UI.toast(added ? '♡ Agregado a favoritos' : 'Eliminado de favoritos', added ? 'success' : 'info');
    return added;
  },
  remove(id) {
    _write(WISH_KEY, this.get().filter(x => x !== id));
    document.dispatchEvent(new CustomEvent('wishlist:updated', {}));
  }
};

window.Cart = Cart;
window.Wishlist = Wishlist;
window.PROMO_CODES = PROMO_CODES;
window.FREE_SHIPPING_MIN = FREE_SHIPPING_MIN;
