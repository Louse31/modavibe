/* ============================================================
   MODAVIBE — store.js (Día 4)
   Ahora obtiene los productos del backend (Express + Supabase)
   Mantiene la misma API que antes para no romper el resto del sitio.
   ============================================================ */

const API_URL = "http://localhost:3000/api";

// Variables internas: aquí guardamos los datos una vez cargados
let PRODUCTS = [];
let CATEGORIES = [];
let _cargado = false;
let _promesaCarga = null;

/* ============================================================
   CONSTANTES (las que el resto del sitio espera encontrar)
   ============================================================ */
const TALLAS_CALZADO = ["36", "37", "38", "39", "40", "41", "42", "43"];
const TALLAS_ROPA = ["XS", "S", "M", "L", "XL"];
const TALLA_UNICA = ["Única"];

/* ============================================================
   CARGAR PRODUCTOS DEL BACKEND
   Esto se ejecuta UNA sola vez. Después se reutiliza.
   ============================================================ */
async function cargarDatos() {
  if (_cargado) return PRODUCTS;
  if (_promesaCarga) return _promesaCarga;

  _promesaCarga = (async () => {
    try {
      // Pedir productos al backend
      const r1 = await fetch(`${API_URL}/productos`);
      const d1 = await r1.json();
      PRODUCTS = (d1.productos || []).map(adaptarProducto);

      // Pedir lista de categorías
      const r2 = await fetch(`${API_URL}/categorias`);
      const d2 = await r2.json();
      CATEGORIES = (d2.categorias || []).map((slug) => ({
        slug,
        nombre: cap(slug),
        tag: slug,
        icon: "",
      }));

      _cargado = true;
      console.log(`✓ ${PRODUCTS.length} productos cargados desde el backend`);

      // Avisar al sitio que los datos ya están listos
      document.dispatchEvent(
        new CustomEvent("store:ready", { detail: { total: PRODUCTS.length } }),
      );

      return PRODUCTS;
    } catch (e) {
      console.error("✗ Error cargando productos del backend:", e);
      console.warn(
        "Asegúrate de que el servidor esté corriendo: node server.js",
      );
      _cargado = true;
      return [];
    }
  })();

  return _promesaCarga;
}

/* ============================================================
   ADAPTADOR: convierte la fila de la BD al formato que el sitio espera
   ============================================================ */
function adaptarProducto(p) {
  // La BD guarda solo algunos campos. Completamos los demás con valores
  // por defecto para que el sitio (cards, detalle, etc.) siga funcionando.
  const tallas = ["tenis", "zapatos"].includes(p.categoria)
    ? TALLAS_CALZADO
    : ["vestidos", "chaquetas", "sport"].includes(p.categoria)
      ? TALLAS_ROPA
      : TALLA_UNICA;

  // Imágenes de Unsplash según categoría (igual que antes)
  const imgPorCategoria = {
    tenis: [
      "1542291026-7eec264c27ff",
      "1600185365483-26d7a4cc7519",
      "1606107557195-0e29a4b5b4aa",
    ],
    zapatos: [
      "1533681904393-9ab6eee7e408",
      "1614252369475-531eba835eb1",
      "1549298916-b41d501d3772",
    ],
    vestidos: [
      "1572804013309-59a88b7e92f1",
      "1539109136881-3be0616acf4b",
      "1496747611176-843222e1e57c",
    ],
    chaquetas: [
      "1551028719-00167b16eac5",
      "1591047139829-d91aecb6caea",
      "1564859228273-274232fdb516",
    ],
    bolsos: [
      "1584917865442-de89df76afd3",
      "1591561954557-26941169b49e",
      "1548036328-c9fa89d128fa",
    ],
    sport: [
      "1518611012118-696072aa579a",
      "1571019613454-1cb2f99b2d8b",
      "1517836357463-d25dfeac3438",
    ],
  };
  const ids = imgPorCategoria[p.categoria] || imgPorCategoria.sport;
  const imagenes = ids.map(
    (id) => `https://images.unsplash.com/photo-${id}?w=800&q=80`,
  );

  return {
    id: p.id,
    nombre: p.nombre,
    categoria: p.categoria,
    subcategoria: p.categoria,
    precio: Number(p.precio),
    precioAnterior: p.precio_anterior ? Number(p.precio_anterior) : null,
    descuento: p.descuento || 0,
    descripcion: p.descripcion || "",
    caracteristicas: [
      "Material premium",
      "Diseño exclusivo",
      "Calidad garantizada",
    ],
    tallas,
    colores: [
      {
        nombre: "Negro",
        hex: "#1a1208",
        stock: Math.floor((p.stock || 10) / 2),
      },
      {
        nombre: "Crema",
        hex: "#e8d5b0",
        stock: Math.ceil((p.stock || 10) / 2),
      },
    ],
    imagenes,
    nuevo: !!p.nuevo,
    destacado: !!p.destacado,
    rating: Number(p.rating) || 4.5,
    resenas: Math.floor(Math.random() * 200) + 20,
    envioGratis: Number(p.precio) > 3000,
    etiquetas: [p.categoria],
  };
}

/* ============================================================
   API PÚBLICA — Lo que el resto del sitio usa
   (Estos nombres deben coincidir con los del store.js original)
   ============================================================ */
const Store = {
  // Carga inicial (se llama desde ui.js antes de render)
  ready: cargarDatos,

  all() {
    return PRODUCTS.slice();
  },

  byId(id) {
    return PRODUCTS.find((p) => p.id === id);
  },

  byCategory(cat) {
    return PRODUCTS.filter((p) => p.categoria === cat);
  },

  nuevos() {
    return PRODUCTS.filter((p) => p.nuevo);
  },

  ofertas() {
    return PRODUCTS.filter((p) => p.descuento > 0);
  },

  destacados() {
    return PRODUCTS.filter((p) => p.destacado);
  },

  related(id, n = 4) {
    const p = this.byId(id);
    if (!p) return [];
    return PRODUCTS.filter(
      (x) => x.id !== id && x.categoria === p.categoria,
    ).slice(0, n);
  },

  search(q) {
    const t = q.toLowerCase().trim();
    if (!t) return [];
    return PRODUCTS.filter(
      (p) =>
        p.nombre.toLowerCase().includes(t) ||
        p.categoria.toLowerCase().includes(t) ||
        p.descripcion.toLowerCase().includes(t),
    );
  },

  stockOf(p, color, talla) {
    const c = p.colores.find((x) => x.nombre === color);
    return c ? c.stock : 0;
  },

  reviewsFor(id) {
    return SAMPLE_REVIEWS.slice(0, Math.floor(Math.random() * 3) + 1);
  },
};

/* ============================================================
   RESEÑAS DE EJEMPLO (igual que antes)
   ============================================================ */
const SAMPLE_REVIEWS = [
  {
    autor: "María R.",
    rating: 5,
    fecha: "2025-08-15",
    texto: "Excelente calidad. Llegó rápido y el material es premium.",
  },
  {
    autor: "Carlos M.",
    rating: 4,
    fecha: "2025-09-02",
    texto: "Muy buen producto, recomendado. El color es tal cual la foto.",
  },
  {
    autor: "Ana P.",
    rating: 5,
    fecha: "2025-09-20",
    texto: "Me encantó. Volveré a comprar sin duda.",
  },
  {
    autor: "Luis F.",
    rating: 4,
    fecha: "2025-10-05",
    texto: "Buen producto y buena atención al cliente.",
  },
];

/* ============================================================
   UTILIDADES
   ============================================================ */
function formatDOP(n) {
  return (
    "RD$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 })
  );
}

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/* ============================================================
   EXPONER GLOBAL (igual que antes)
   ============================================================ */
window.PRODUCTS = PRODUCTS; // se llenará tras cargarDatos
window.CATEGORIES = CATEGORIES;
window.SAMPLE_REVIEWS = SAMPLE_REVIEWS;
window.Store = Store;
window.formatDOP = formatDOP;
window.TALLAS_CALZADO = TALLAS_CALZADO;
window.TALLAS_ROPA = TALLAS_ROPA;
window.TALLA_UNICA = TALLA_UNICA;

// Iniciar la carga apenas se carga el script
cargarDatos().then(() => {
  // Actualizar las referencias globales con los datos ya cargados
  window.PRODUCTS = PRODUCTS;
  window.CATEGORIES = CATEGORIES;
});
