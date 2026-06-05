/* ============================================================
   MODAVIBE — checkout.js
   ============================================================ */
(() => {
  const { qs, qsa } = UI;

  const PROVINCIAS = ['Azua','Bahoruco','Barahona','Dajabón','Distrito Nacional','Duarte','El Seibo','Elías Piña','Espaillat','Hato Mayor','Hermanas Mirabal','Independencia','La Altagracia','La Romana','La Vega','María Trinidad Sánchez','Monseñor Nouel','Monte Cristi','Monte Plata','Pedernales','Peravia','Puerto Plata','Samaná','San Cristóbal','San José de Ocoa','San Juan','San Pedro de Macorís','Sánchez Ramírez','Santiago','Santiago Rodríguez','Santo Domingo','Valverde'];
  const CIUDADES = ['Santo Domingo','Santiago','La Vega','San Cristóbal','Puerto Plata','San Pedro de Macorís','La Romana','Higüey','Moca','Bonao','San Francisco de Macorís','Baní','Azua','Barahona'];

  let step = 1;
  const data = { metodoEnvio: 'estandar', metodoPago: 'tarjeta' };

  /* ---------- init ---------- */
  window.initCheckout = function () {
    if (!Cart.getCart().length) { location.href = 'carrito.html'; return; }

    // poblar selects
    qs('#coProvincia').innerHTML = '<option value="">Selecciona…</option>' + PROVINCIAS.map(p => `<option>${p}</option>`).join('');
    qs('#coCiudad').innerHTML = '<option value="">Selecciona…</option>' + CIUDADES.map(c => `<option>${c}</option>`).join('');

    // prellenar si hay usuario guardado
    const u = JSON.parse(localStorage.getItem('modavibe_user') || 'null');
    if (u) { qs('#coEmail').value = u.email || ''; qs('#coNombre').value = u.nombre || ''; qs('#coTel').value = u.telefono || ''; }

    renderSummary();
    bindValidation();
    bindShipping();
    bindPayment();
    bindNav();
    updateProgress();
  };

  /* ---------- validación ---------- */
  const validators = {
    coEmail: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Correo no válido',
    coNombre: v => v.trim().length >= 3 || 'Ingresa tu nombre completo',
    coTel: v => /^(\+?1[-\s]?)?(809|829|849)[-\s]?\d{3}[-\s]?\d{4}$/.test(v.replace(/\s/g, '')) || 'Teléfono dominicano no válido (809/829/849)',
    coDir: v => v.trim().length >= 5 || 'Ingresa tu dirección',
    coCiudad: v => !!v || 'Selecciona una ciudad',
    coProvincia: v => !!v || 'Selecciona una provincia',
    cardNum: v => v.replace(/\s/g, '').length >= 15 || 'Número de tarjeta incompleto',
    cardName: v => v.trim().length >= 3 || 'Nombre en la tarjeta requerido',
    cardExp: v => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v) || 'Formato MM/AA',
    cardCvv: v => /^\d{3,4}$/.test(v) || 'CVV inválido'
  };

  function validateField(el) {
    const fn = validators[el.id];
    if (!fn) return true;
    const res = fn(el.value);
    const wrap = el.closest('.field');
    if (res === true) { el.classList.remove('invalid'); wrap?.classList.remove('has-error'); return true; }
    el.classList.add('invalid');
    if (wrap) { wrap.classList.add('has-error'); const err = wrap.querySelector('.err'); if (err) err.textContent = res; }
    return false;
  }

  function bindValidation() {
    qsa('.field input, .field select').forEach(el => {
      el.addEventListener('blur', () => validateField(el));
      el.addEventListener('input', () => { if (el.classList.contains('invalid')) validateField(el); refreshNext(); });
      el.addEventListener('change', refreshNext);
    });

    // formato tarjeta
    const num = qs('#cardNum');
    num?.addEventListener('input', () => {
      let v = num.value.replace(/\D/g, '').slice(0, 16);
      num.value = v.replace(/(.{4})/g, '$1 ').trim();
      const brand = detectBrand(v);
      qs('#cardBrand').textContent = brand;
    });
    const exp = qs('#cardExp');
    exp?.addEventListener('input', () => {
      let v = exp.value.replace(/\D/g, '').slice(0, 4);
      if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
      exp.value = v;
    });
    const cvv = qs('#cardCvv');
    cvv?.addEventListener('input', () => cvv.value = cvv.value.replace(/\D/g, '').slice(0, 4));

    // contador de caracteres
    const ta = qs('#coInstr');
    if (ta) {
      const cc = qs('#instrCount');
      ta.addEventListener('input', () => cc.textContent = `${ta.value.length}/200`);
    }
  }

  function detectBrand(num) {
    if (/^4/.test(num)) return 'Visa';
    if (/^5[1-5]/.test(num) || /^2[2-7]/.test(num)) return 'Mastercard';
    if (/^3[47]/.test(num)) return 'Amex';
    return '';
  }

  function stepValid(s) {
    let ids = [];
    if (s === 1) ids = ['coEmail', 'coNombre', 'coTel'];
    if (s === 2) ids = ['coDir', 'coCiudad', 'coProvincia'];
    if (s === 3) ids = (data.metodoPago === 'tarjeta') ? ['cardNum', 'cardName', 'cardExp', 'cardCvv'] : [];
    return ids.every(id => { const el = qs('#' + id); return el && validators[id] && validators[id](el.value) === true; });
  }

  function refreshNext() {
    const btn = qs('#btnNext');
    if (btn) btn.disabled = !stepValid(step);
  }

  /* ---------- envío ---------- */
  function bindShipping() {
    qsa('[name="envio"]').forEach(r => r.addEventListener('change', () => {
      data.metodoEnvio = r.value;
      qsa('.ship-opt').forEach(o => o.classList.toggle('on', o.contains(r)));
      renderSummary();
    }));
  }

  /* ---------- pago ---------- */
  function bindPayment() {
    qsa('[name="pago"]').forEach(r => r.addEventListener('change', () => {
      data.metodoPago = r.value;
      qsa('.pay-opt').forEach(o => o.classList.toggle('on', o.contains(r)));
      qsa('.pay-detail').forEach(d => d.classList.toggle('open', d.dataset.pay === r.value));
      refreshNext();
    }));
  }

  /* ---------- navegación de pasos ---------- */
  function bindNav() {
    qs('#btnNext').addEventListener('click', () => {
      // validar visualmente todos los del paso
      const ids = step === 1 ? ['coEmail', 'coNombre', 'coTel'] : step === 2 ? ['coDir', 'coCiudad', 'coProvincia'] : (data.metodoPago === 'tarjeta' ? ['cardNum', 'cardName', 'cardExp', 'cardCvv'] : []);
      let ok = true; ids.forEach(id => { if (!validateField(qs('#' + id))) ok = false; });
      if (!ok) return;

      if (step === 3) { processPayment(); return; }
      step++; showStep();
    });
    qs('#btnBack').addEventListener('click', () => { if (step > 1) { step--; showStep(); } });
  }

  function showStep() {
    qsa('.step').forEach(s => s.classList.toggle('active', +s.dataset.step === step));
    qs('#btnBack').style.visibility = step === 1 ? 'hidden' : 'visible';
    qs('#btnNext').textContent = step === 3 ? 'Pagar ahora' : 'Siguiente';
    updateProgress(); refreshNext();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateProgress() {
    qsa('.pstep').forEach((p, i) => {
      const n = i + 1;
      p.classList.toggle('active', n === step);
      p.classList.toggle('done', n < step);
    });
    qs('#progressFill').style.width = ((step - 1) / 3 * 84) + '%';
  }

  /* ---------- procesar pago ---------- */
  function processPayment() {
    const loader = qs('#payLoader');
    loader.classList.add('open');

    // guardar usuario si pidió guardar
    if (qs('#saveInfo')?.checked) {
      localStorage.setItem('modavibe_user', JSON.stringify({
        email: qs('#coEmail').value, nombre: qs('#coNombre').value, telefono: qs('#coTel').value,
        direccion: qs('#coDir').value, ciudad: qs('#coCiudad').value, provincia: qs('#coProvincia').value
      }));
    }

    const orderNum = '#MV-' + Math.random().toString(36).slice(2, 9).toUpperCase();
    const order = {
      numero: orderNum,
      fecha: new Date().toISOString(),
      email: qs('#coEmail').value,
      nombre: qs('#coNombre').value,
      items: Cart.getCart(),
      subtotal: Cart.getCartSubtotal(),
      descuento: Cart.getDiscount(),
      envio: Cart.getShipping(data.metodoEnvio),
      tax: Cart.getTax(),
      total: Cart.getCartTotal(data.metodoEnvio),
      metodoEnvio: data.metodoEnvio,
      metodoPago: data.metodoPago,
      direccion: `${qs('#coDir').value}, ${qs('#coCiudad').value}, ${qs('#coProvincia').value}`,
      estado: 'Procesando'
    };

    const orders = JSON.parse(localStorage.getItem('modavibe_orders') || '[]');
    orders.unshift(order);
    localStorage.setItem('modavibe_orders', JSON.stringify(orders));
    localStorage.setItem('modavibe_last_order', JSON.stringify(order));

    setTimeout(() => {
      Cart.clearCart();
      location.href = 'confirmacion.html';
    }, 2000);
  }

  /* ---------- resumen lateral ---------- */
  function renderSummary() {
    const items = Cart.getCart();
    const sub = Cart.getCartSubtotal(), disc = Cart.getDiscount();
    const ship = Cart.getShipping(data.metodoEnvio), tax = Cart.getTax();
    const total = Cart.getCartTotal(data.metodoEnvio);
    qs('#coSummary').innerHTML = `
      <h3>Tu pedido</h3>
      ${items.map(it => `
        <div class="co-item">
          <img src="${it.imagen}" alt="">
          <div><div class="ci-n">${it.nombre}</div><div class="ci-s">${it.color} · ${it.talla} · x${it.cantidad}</div></div>
          <div class="ci-p">${formatDOP(it.precio * it.cantidad)}</div>
        </div>`).join('')}
      <div style="margin-top:1rem">
        <div class="co-row"><span>Subtotal</span><span>${formatDOP(sub)}</span></div>
        ${disc ? `<div class="co-row discount"><span>Descuento</span><span>−${formatDOP(disc)}</span></div>` : ''}
        <div class="co-row"><span>Envío</span><span>${ship === 0 ? 'GRATIS' : formatDOP(ship)}</span></div>
        <div class="co-row"><span>ITBIS (18%)</span><span>${formatDOP(tax)}</span></div>
        <div class="co-total"><span class="l">Total</span><span class="v">${formatDOP(total)}</span></div>
      </div>`;
  }
})();
