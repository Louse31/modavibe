/* ============================================================
   MODAVIBE — store.js
   Base de datos de productos (cliente). Sin backend.
   Expone: window.PRODUCTS, helpers de consulta y formato.
   ============================================================ */

const IMG = (q, sig) =>
  `https://images.unsplash.com/${q}?auto=format&fit=crop&w=800&h=1000&q=80&sig=${sig}`;

/* Conjuntos de fotos por categoría (IDs reales de Unsplash) */
const PHOTOS = {
  tenis: [
    'photo-1542291026-7eec264c27ff', 'photo-1595950653106-6c9ebd614d3a',
    'photo-1600269452121-4f2416e55c28', 'photo-1606107557195-0e29a4b5b4aa',
    'photo-1491553895911-0055eca6402d', 'photo-1525966222134-fcfa99b8ae77'
  ],
  zapatos: [
    'photo-1543163521-1bf539c55dd2', 'photo-1614252369475-531eba835eb1',
    'photo-1560769629-975ec94e6a86', 'photo-1582897085656-c636d006a246',
    'photo-1449505278894-297fdb3edbc1'
  ],
  vestidos: [
    'photo-1572804013309-59a88b7e92f1', 'photo-1595777457583-95e059d581b8',
    'photo-1566174053879-31528523f8ae', 'photo-1539008835657-9e8e9680c956',
    'photo-1623609163859-ca93c959b98a'
  ],
  chaquetas: [
    'photo-1551028719-00167b16eac5', 'photo-1591047139829-d91aecb6caea',
    'photo-1520975954732-35dd22299614', 'photo-1611312449408-fcece27cdbb7'
  ],
  bolsos: [
    'photo-1584917865442-de89df76afd3', 'photo-1548036328-c9fa89d128fa',
    'photo-1559563458-527698bf5295', 'photo-1566150905458-1bf1fc113f0d'
  ],
  sport: [
    'photo-1556906781-9a412961c28c', 'photo-1517836357463-d25dfeac3438',
    'photo-1571019613454-1cb2f99b2d8b', 'photo-1538805060514-97d9cc17730c'
  ]
};

let _ic = {}; // contador de firmas por categoría para variar imágenes
function imgs(cat, n = 3) {
  const pool = PHOTOS[cat] || PHOTOS.tenis;
  _ic[cat] = _ic[cat] || 0;
  const out = [];
  for (let i = 0; i < n; i++) {
    const id = pool[(_ic[cat] + i) % pool.length];
    out.push(IMG(id, _ic[cat] * 10 + i));
  }
  _ic[cat] += 1;
  return out;
}

const TALLAS_CALZADO = ['36', '37', '38', '39', '40', '41', '42', '43'];
const TALLAS_ROPA = ['XS', 'S', 'M', 'L', 'XL'];
const TALLA_UNICA = ['Única'];

const PRODUCTS = [
  /* ---------------- TENIS ---------------- */
  {
    id: 'MV-001', nombre: 'Air Flow Pro Max', categoria: 'tenis', subcategoria: 'sneakers',
    precio: 6200, precioAnterior: null, descuento: null,
    descripcion: 'Sneakers de alto rendimiento con amortiguación de aire visible y upper de malla transpirable. Diseñados para acompañarte todo el día con un estilo urbano inconfundible.',
    caracteristicas: ['Amortiguación de aire visible', 'Upper de malla transpirable', 'Suela de goma antideslizante', 'Plantilla acolchada extraíble'],
    tallas: TALLAS_CALZADO,
    colores: [{ nombre: 'Beige', hex: '#E8D5B0', stock: 6 }, { nombre: 'Negro', hex: '#1A1208', stock: 4 }, { nombre: 'Blanco', hex: '#F5EFE0', stock: 2 }],
    imagenes: imgs('tenis'), nuevo: true, destacado: true, rating: 4.8, reseñas: 214, envioGratis: true,
    etiquetas: ['casual', 'premium', 'tendencia', 'deportivo']
  },
  {
    id: 'MV-002', nombre: 'Jordan Heritage Tan', categoria: 'tenis', subcategoria: 'sneakers',
    precio: 4500, precioAnterior: 5800, descuento: 22,
    descripcion: 'Un clásico reinventado en tonos tierra. Cuero genuino y detalles cosidos a mano para un look que nunca pasa de moda.',
    caracteristicas: ['Cuero genuino premium', 'Suela de goma de alto agarre', 'Forro acolchado', 'Cordones de repuesto incluidos'],
    tallas: TALLAS_CALZADO,
    colores: [{ nombre: 'Tan', hex: '#A8431F', stock: 5 }, { nombre: 'Blanco', hex: '#F5EFE0', stock: 3 }],
    imagenes: imgs('tenis'), nuevo: false, destacado: false, rating: 4.7, reseñas: 128, envioGratis: true,
    etiquetas: ['casual', 'premium', 'clásico']
  },
  {
    id: 'MV-003', nombre: 'Runner Cloud Lite', categoria: 'tenis', subcategoria: 'running',
    precio: 3900, precioAnterior: null, descuento: null,
    descripcion: 'Ligereza extrema para tus carreras diarias. Tecnología de espuma reactiva que devuelve energía en cada paso.',
    caracteristicas: ['Espuma reactiva ultraligera', 'Solo 220g de peso', 'Drop de 8mm', 'Transpirabilidad 360°'],
    tallas: TALLAS_CALZADO,
    colores: [{ nombre: 'Gris', hex: '#8a8275', stock: 8 }, { nombre: 'Rust', hex: '#A8431F', stock: 4 }],
    imagenes: imgs('tenis'), nuevo: true, destacado: false, rating: 4.6, reseñas: 89, envioGratis: true,
    etiquetas: ['deportivo', 'running', 'ligero']
  },
  {
    id: 'MV-004', nombre: 'Street Court Classic', categoria: 'tenis', subcategoria: 'lifestyle',
    precio: 3400, precioAnterior: null, descuento: null,
    descripcion: 'El sneaker de cancha que conquistó las calles. Silueta atemporal en cuero mate con suela vulcanizada.',
    caracteristicas: ['Cuero mate', 'Suela vulcanizada', 'Diseño retro de cancha', 'Construcción reforzada'],
    tallas: TALLAS_CALZADO,
    colores: [{ nombre: 'Blanco', hex: '#F5EFE0', stock: 7 }, { nombre: 'Negro', hex: '#1A1208', stock: 5 }],
    imagenes: imgs('tenis'), nuevo: false, destacado: false, rating: 4.5, reseñas: 156, envioGratis: false,
    etiquetas: ['casual', 'retro', 'lifestyle']
  },

  /* ---------------- ZAPATOS ---------------- */
  {
    id: 'MV-005', nombre: 'Stiletto Clásico', categoria: 'zapatos', subcategoria: 'tacones',
    precio: 4100, precioAnterior: null, descuento: null,
    descripcion: 'Elegancia pura en un tacón de 10cm. Acabado en charol con plantilla acolchada para comodidad durante toda la noche.',
    caracteristicas: ['Tacón de 10cm', 'Acabado en charol', 'Plantilla acolchada', 'Suela antideslizante'],
    tallas: ['35', '36', '37', '38', '39', '40'],
    colores: [{ nombre: 'Negro', hex: '#1A1208', stock: 6 }, { nombre: 'Rust', hex: '#A8431F', stock: 3 }],
    imagenes: imgs('zapatos'), nuevo: false, destacado: false, rating: 4.6, reseñas: 97, envioGratis: true,
    etiquetas: ['formal', 'elegante', 'noche']
  },
  {
    id: 'MV-006', nombre: 'Oxford Cuero Marrón', categoria: 'zapatos', subcategoria: 'formal',
    precio: 5300, precioAnterior: 6800, descuento: 22,
    descripcion: 'Zapato Oxford de cuero full-grain con costura Goodyear. La definición de la elegancia masculina clásica.',
    caracteristicas: ['Cuero full-grain', 'Costura Goodyear', 'Suela de cuero', 'Hecho a mano'],
    tallas: TALLAS_CALZADO,
    colores: [{ nombre: 'Marrón', hex: '#5C3A1E', stock: 4 }, { nombre: 'Negro', hex: '#1A1208', stock: 6 }],
    imagenes: imgs('zapatos'), nuevo: false, destacado: false, rating: 4.9, reseñas: 73, envioGratis: true,
    etiquetas: ['formal', 'premium', 'clásico', 'cuero']
  },
  {
    id: 'MV-007', nombre: 'Mocasín Suede Camel', categoria: 'zapatos', subcategoria: 'casual',
    precio: 3700, precioAnterior: null, descuento: null,
    descripcion: 'Mocasín de gamuza suave en tono camel. Comodidad sin esfuerzo para el día a día con un toque sofisticado.',
    caracteristicas: ['Gamuza genuina', 'Sin cordones', 'Plantilla de memoria', 'Suela flexible'],
    tallas: TALLAS_CALZADO,
    colores: [{ nombre: 'Camel', hex: '#C9973A', stock: 5 }, { nombre: 'Gris', hex: '#8a8275', stock: 4 }],
    imagenes: imgs('zapatos'), nuevo: true, destacado: false, rating: 4.4, reseñas: 61, envioGratis: false,
    etiquetas: ['casual', 'cómodo', 'gamuza']
  },
  {
    id: 'MV-008', nombre: 'Sandalia Tira Dorada', categoria: 'zapatos', subcategoria: 'sandalias',
    precio: 2800, precioAnterior: null, descuento: null,
    descripcion: 'Sandalia minimalista con tiras doradas. El accesorio perfecto para tus looks de verano más chic.',
    caracteristicas: ['Tiras metalizadas', 'Tacón bajo de 4cm', 'Hebilla ajustable', 'Suela acolchada'],
    tallas: ['35', '36', '37', '38', '39', '40'],
    colores: [{ nombre: 'Dorado', hex: '#C9973A', stock: 7 }, { nombre: 'Beige', hex: '#E8D5B0', stock: 5 }],
    imagenes: imgs('zapatos'), nuevo: false, destacado: false, rating: 4.3, reseñas: 44, envioGratis: false,
    etiquetas: ['verano', 'elegante', 'sandalia']
  },

  /* ---------------- VESTIDOS ---------------- */
  {
    id: 'MV-009', nombre: 'Vestido Midi Floral', categoria: 'vestidos', subcategoria: 'midi',
    precio: 3850, precioAnterior: 5500, descuento: 30,
    descripcion: 'Vestido midi con estampado floral en gasa fluida. Silueta favorecedora con cintura entallada y falda con vuelo.',
    caracteristicas: ['Gasa fluida', 'Estampado floral exclusivo', 'Cintura entallada', 'Forro interior'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Crema', hex: '#F5EFE0', stock: 6 }, { nombre: 'Rust', hex: '#A8431F', stock: 3 }],
    imagenes: imgs('vestidos'), nuevo: false, destacado: true, rating: 4.8, reseñas: 187, envioGratis: true,
    etiquetas: ['femenino', 'floral', 'tendencia', 'verano']
  },
  {
    id: 'MV-010', nombre: 'Vestido Gala Satén', categoria: 'vestidos', subcategoria: 'gala',
    precio: 7200, precioAnterior: null, descuento: null,
    descripcion: 'Vestido largo de satén para ocasiones especiales. Caída impecable y un brillo sutil que ilumina cualquier evento.',
    caracteristicas: ['Satén premium', 'Largo hasta el suelo', 'Abertura lateral', 'Cierre invisible'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Dorado', hex: '#C9973A', stock: 4 }, { nombre: 'Negro', hex: '#1A1208', stock: 5 }],
    imagenes: imgs('vestidos'), nuevo: true, destacado: false, rating: 4.9, reseñas: 92, envioGratis: true,
    etiquetas: ['gala', 'elegante', 'noche', 'premium']
  },
  {
    id: 'MV-011', nombre: 'Vestido Casual Lino', categoria: 'vestidos', subcategoria: 'casual',
    precio: 2950, precioAnterior: null, descuento: null,
    descripcion: 'Vestido de lino transpirable, ideal para el clima cálido. Corte recto y cómodo con bolsillos laterales.',
    caracteristicas: ['100% lino', 'Bolsillos laterales', 'Corte holgado', 'Transpirable'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Beige', hex: '#E8D5B0', stock: 8 }, { nombre: 'Marrón', hex: '#5C3A1E', stock: 4 }],
    imagenes: imgs('vestidos'), nuevo: false, destacado: false, rating: 4.5, reseñas: 118, envioGratis: false,
    etiquetas: ['casual', 'verano', 'cómodo', 'lino']
  },
  {
    id: 'MV-012', nombre: 'Vestido Wrap Premium', categoria: 'vestidos', subcategoria: 'wrap',
    precio: 4300, precioAnterior: null, descuento: null,
    descripcion: 'Vestido cruzado que se adapta a tu figura. Versátil para la oficina o una cena, con tejido de caída elegante.',
    caracteristicas: ['Diseño cruzado ajustable', 'Tejido de caída', 'Manga 3/4', 'Versátil día/noche'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Rust', hex: '#A8431F', stock: 5 }, { nombre: 'Negro', hex: '#1A1208', stock: 6 }],
    imagenes: imgs('vestidos'), nuevo: true, destacado: false, rating: 4.7, reseñas: 64, envioGratis: true,
    etiquetas: ['femenino', 'versátil', 'oficina']
  },

  /* ---------------- CHAQUETAS ---------------- */
  {
    id: 'MV-013', nombre: 'Denim Oversize Edition', categoria: 'chaquetas', subcategoria: 'denim',
    precio: 5500, precioAnterior: null, descuento: null,
    descripcion: 'Chaqueta de denim oversize con lavado vintage. Una pieza statement que combina con todo en tu armario.',
    caracteristicas: ['Denim de algodón pesado', 'Lavado vintage', 'Corte oversize', 'Botones metálicos'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Azul', hex: '#4a5a6a', stock: 6 }, { nombre: 'Negro', hex: '#1A1208', stock: 3 }],
    imagenes: imgs('chaquetas'), nuevo: true, destacado: false, rating: 4.6, reseñas: 143, envioGratis: true,
    etiquetas: ['casual', 'denim', 'tendencia', 'oversize']
  },
  {
    id: 'MV-014', nombre: 'Blazer Estructurado', categoria: 'chaquetas', subcategoria: 'blazer',
    precio: 6100, precioAnterior: 7500, descuento: 19,
    descripcion: 'Blazer de corte estructurado con hombros definidos. La pieza clave para un look profesional impecable.',
    caracteristicas: ['Hombros estructurados', 'Tejido anti-arrugas', 'Forro de raso', 'Solapa de pico'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Camel', hex: '#C9973A', stock: 4 }, { nombre: 'Negro', hex: '#1A1208', stock: 5 }],
    imagenes: imgs('chaquetas'), nuevo: false, destacado: false, rating: 4.8, reseñas: 78, envioGratis: true,
    etiquetas: ['formal', 'oficina', 'premium', 'elegante']
  },
  {
    id: 'MV-015', nombre: 'Bomber Satinada', categoria: 'chaquetas', subcategoria: 'bomber',
    precio: 4700, precioAnterior: null, descuento: null,
    descripcion: 'Bomber de acabado satinado con puños elásticos. Estilo urbano con un toque de brillo sofisticado.',
    caracteristicas: ['Acabado satinado', 'Puños y cintura elásticos', 'Bolsillos con cremallera', 'Forro ligero'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Dorado', hex: '#C9973A', stock: 5 }, { nombre: 'Negro', hex: '#1A1208', stock: 6 }],
    imagenes: imgs('chaquetas'), nuevo: false, destacado: false, rating: 4.4, reseñas: 52, envioGratis: false,
    etiquetas: ['urbano', 'casual', 'bomber']
  },
  {
    id: 'MV-016', nombre: 'Abrigo Lana Largo', categoria: 'chaquetas', subcategoria: 'abrigo',
    precio: 8400, precioAnterior: null, descuento: null,
    descripcion: 'Abrigo largo de mezcla de lana. Calidez y elegancia atemporal para los días más fríos.',
    caracteristicas: ['Mezcla de lana 70%', 'Largo midi', 'Cinturón a juego', 'Doble botonadura'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Camel', hex: '#C9973A', stock: 3 }, { nombre: 'Gris', hex: '#8a8275', stock: 4 }],
    imagenes: imgs('chaquetas'), nuevo: true, destacado: false, rating: 4.9, reseñas: 38, envioGratis: true,
    etiquetas: ['invierno', 'premium', 'elegante', 'lana']
  },

  /* ---------------- BOLSOS ---------------- */
  {
    id: 'MV-017', nombre: 'Mini Bag Premium', categoria: 'bolsos', subcategoria: 'mini',
    precio: 2900, precioAnterior: null, descuento: null,
    descripcion: 'Mini bolso de mano en cuero vegano. Compacto pero con espacio inteligente para lo esencial.',
    caracteristicas: ['Cuero vegano premium', 'Cadena dorada desmontable', 'Compartimento interior', 'Cierre magnético'],
    tallas: TALLA_UNICA,
    colores: [{ nombre: 'Rust', hex: '#A8431F', stock: 8 }, { nombre: 'Negro', hex: '#1A1208', stock: 6 }, { nombre: 'Beige', hex: '#E8D5B0', stock: 4 }],
    imagenes: imgs('bolsos'), nuevo: false, destacado: false, rating: 4.5, reseñas: 109, envioGratis: false,
    etiquetas: ['accesorio', 'tendencia', 'compacto']
  },
  {
    id: 'MV-018', nombre: 'Tote Cuero Estructurado', categoria: 'bolsos', subcategoria: 'tote',
    precio: 5800, precioAnterior: 7200, descuento: 19,
    descripcion: 'Bolso tote espacioso de cuero estructurado. Perfecto para el trabajo o las compras, sin sacrificar el estilo.',
    caracteristicas: ['Cuero genuino', 'Gran capacidad', 'Asas reforzadas', 'Bolsillo para laptop 14"'],
    tallas: TALLA_UNICA,
    colores: [{ nombre: 'Marrón', hex: '#5C3A1E', stock: 5 }, { nombre: 'Negro', hex: '#1A1208', stock: 4 }],
    imagenes: imgs('bolsos'), nuevo: false, destacado: false, rating: 4.7, reseñas: 86, envioGratis: true,
    etiquetas: ['oficina', 'premium', 'espacioso', 'cuero']
  },
  {
    id: 'MV-019', nombre: 'Bandolera Crossbody', categoria: 'bolsos', subcategoria: 'crossbody',
    precio: 3200, precioAnterior: null, descuento: null,
    descripcion: 'Bandolera cruzada con correa ajustable. Manos libres y estilo asegurado para tu día a día.',
    caracteristicas: ['Correa ajustable', 'Múltiples compartimentos', 'Cierre seguro', 'Ligera y resistente'],
    tallas: TALLA_UNICA,
    colores: [{ nombre: 'Camel', hex: '#C9973A', stock: 7 }, { nombre: 'Negro', hex: '#1A1208', stock: 5 }],
    imagenes: imgs('bolsos'), nuevo: true, destacado: false, rating: 4.4, reseñas: 71, envioGratis: false,
    etiquetas: ['casual', 'práctico', 'crossbody']
  },
  {
    id: 'MV-020', nombre: 'Clutch Noche Metálico', categoria: 'bolsos', subcategoria: 'clutch',
    precio: 2400, precioAnterior: null, descuento: null,
    descripcion: 'Clutch metalizado para tus salidas nocturnas. Pequeño detalle que eleva cualquier outfit de gala.',
    caracteristicas: ['Acabado metalizado', 'Cadena oculta', 'Cierre de broche', 'Interior forrado'],
    tallas: TALLA_UNICA,
    colores: [{ nombre: 'Dorado', hex: '#C9973A', stock: 6 }, { nombre: 'Negro', hex: '#1A1208', stock: 4 }],
    imagenes: imgs('bolsos'), nuevo: false, destacado: false, rating: 4.3, reseñas: 33, envioGratis: false,
    etiquetas: ['noche', 'elegante', 'gala']
  },

  /* ---------------- SPORT ---------------- */
  {
    id: 'MV-021', nombre: 'Set Deportivo Flex', categoria: 'sport', subcategoria: 'conjunto',
    precio: 3200, precioAnterior: 4000, descuento: 20,
    descripcion: 'Conjunto deportivo de dos piezas con tejido de compresión. Libertad de movimiento para entrenar al máximo.',
    caracteristicas: ['Tejido de compresión', 'Secado rápido', 'Cintura alta', 'Anti-transpirante'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Negro', hex: '#1A1208', stock: 9 }, { nombre: 'Rust', hex: '#A8431F', stock: 5 }],
    imagenes: imgs('sport'), nuevo: false, destacado: false, rating: 4.6, reseñas: 167, envioGratis: false,
    etiquetas: ['deportivo', 'gym', 'cómodo', 'tendencia']
  },
  {
    id: 'MV-022', nombre: 'Leggings High Tech', categoria: 'sport', subcategoria: 'leggings',
    precio: 2100, precioAnterior: null, descuento: null,
    descripcion: 'Leggings de cintura alta con efecto push-up. Tejido opaco que no transparenta ni en las posturas más exigentes.',
    caracteristicas: ['Efecto push-up', 'Tejido 100% opaco', 'Bolsillo lateral', 'Costuras planas'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Negro', hex: '#1A1208', stock: 10 }, { nombre: 'Gris', hex: '#8a8275', stock: 6 }],
    imagenes: imgs('sport'), nuevo: true, destacado: false, rating: 4.7, reseñas: 203, envioGratis: false,
    etiquetas: ['deportivo', 'yoga', 'gym']
  },
  {
    id: 'MV-023', nombre: 'Hoodie Tech Fleece', categoria: 'sport', subcategoria: 'sudadera',
    precio: 3600, precioAnterior: null, descuento: null,
    descripcion: 'Sudadera con capucha de tech fleece. Calidez ligera para entrenar o para tu look athleisure.',
    caracteristicas: ['Tech fleece premium', 'Capucha ajustable', 'Bolsillo canguro', 'Puños elásticos'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Gris', hex: '#8a8275', stock: 7 }, { nombre: 'Negro', hex: '#1A1208', stock: 5 }],
    imagenes: imgs('sport'), nuevo: false, destacado: false, rating: 4.5, reseñas: 91, envioGratis: true,
    etiquetas: ['athleisure', 'casual', 'cómodo']
  },
  {
    id: 'MV-024', nombre: 'Top Deportivo Impact', categoria: 'sport', subcategoria: 'top',
    precio: 1800, precioAnterior: null, descuento: null,
    descripcion: 'Top deportivo de alto soporte para impacto intenso. Sujeción y comodidad para tus entrenamientos más duros.',
    caracteristicas: ['Alto soporte', 'Tirantes ajustables', 'Copas removibles', 'Espalda nadadora'],
    tallas: TALLAS_ROPA,
    colores: [{ nombre: 'Rust', hex: '#A8431F', stock: 8 }, { nombre: 'Negro', hex: '#1A1208', stock: 6 }],
    imagenes: imgs('sport'), nuevo: false, destacado: false, rating: 4.4, reseñas: 58, envioGratis: false,
    etiquetas: ['deportivo', 'gym', 'running']
  }
];

/* ---------------- Metadatos de categorías ---------------- */
const CATEGORIES = [
  { slug: 'tenis', nombre: 'Tenis', tag: 'Calzado Deportivo', icon: '👟' },
  { slug: 'zapatos', nombre: 'Zapatos', tag: 'Calzado Formal', icon: '👠' },
  { slug: 'vestidos', nombre: 'Vestidos', tag: 'Moda Femenina', icon: '👗' },
  { slug: 'chaquetas', nombre: 'Chaquetas', tag: 'Outerwear', icon: '🧥' },
  { slug: 'bolsos', nombre: 'Bolsos', tag: 'Accesorios', icon: '👜' },
  { slug: 'sport', nombre: 'Sport', tag: 'Ropa Sport', icon: '👕' }
];

/* ---------------- Reseñas simuladas ---------------- */
const SAMPLE_REVIEWS = [
  { autor: 'María R.', iniciales: 'MR', fecha: '12 may 2025', estrellas: 5, texto: 'Superó mis expectativas. La calidad es excelente y llegó rapidísimo.' },
  { autor: 'Carlos P.', iniciales: 'CP', fecha: '3 may 2025', estrellas: 5, texto: 'Exactamente como en las fotos. Material premium y muy cómodo.' },
  { autor: 'Ana S.', iniciales: 'AS', fecha: '28 abr 2025', estrellas: 4, texto: 'Muy bonito, aunque la talla quedó un poco justa. Recomiendo pedir una más.' },
  { autor: 'Juliana L.', iniciales: 'JL', fecha: '15 abr 2025', estrellas: 5, texto: 'Mi compra favorita del año. Volveré a comprar sin dudarlo.' }
];

/* ---------------- Helpers de consulta ---------------- */
const Store = {
  all: () => PRODUCTS.slice(),
  byId: (id) => PRODUCTS.find(p => p.id === id) || null,
  byCategory: (cat) => PRODUCTS.filter(p => p.categoria === cat),
  nuevos: () => PRODUCTS.filter(p => p.nuevo),
  ofertas: () => PRODUCTS.filter(p => p.descuento),
  destacados: () => PRODUCTS.filter(p => p.destacado),
  related: (id, n = 4) => {
    const p = Store.byId(id);
    if (!p) return [];
    return PRODUCTS.filter(x => x.categoria === p.categoria && x.id !== id).slice(0, n);
  },
  search: (q) => {
    if (!q) return [];
    const t = q.toLowerCase().trim();
    return PRODUCTS.filter(p =>
      p.nombre.toLowerCase().includes(t) ||
      p.descripcion.toLowerCase().includes(t) ||
      p.categoria.toLowerCase().includes(t) ||
      p.etiquetas.some(e => e.toLowerCase().includes(t))
    );
  },
  stockOf: (p) => (p.colores || []).reduce((s, c) => s + (c.stock || 0), 0),
  reviewsFor: (p) => SAMPLE_REVIEWS.slice(0, Math.min(4, Math.max(2, Math.round((p.reseñas || 0) / 50))))
};

/* ---------------- Formato de moneda DOP ---------------- */
function formatDOP(n) {
  return 'RD$' + Number(n).toLocaleString('es-DO', { maximumFractionDigits: 0 });
}

/* Exponer global */
window.PRODUCTS = PRODUCTS;
window.CATEGORIES = CATEGORIES;
window.SAMPLE_REVIEWS = SAMPLE_REVIEWS;
window.Store = Store;
window.formatDOP = formatDOP;
