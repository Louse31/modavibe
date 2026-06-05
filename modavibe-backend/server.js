/* ============================================================
   MODAVIBE Backend — server.js (Día 3)
   Ahora conectado a Supabase (base de datos real)
   ============================================================ */

// 1. Cargar las variables secretas del archivo .env
require("dotenv").config();

// 2. Importar Express y Supabase
const express = require("express");
const { createClient } = require("@supabase/supabase-js");
const cors = require("cors");

// 3. Crear la conexión a Supabase
//    Usa las claves de tu archivo .env
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY,
);

// 4. Crear el servidor Express
const app = express();
app.use(cors()); // ← permite que el frontend pida datos
app.use(express.json());

/* ============================================================
   RUTAS — Aquí definimos qué responde el servidor
   ============================================================ */

// RUTA: Página principal
app.get("/", (req, res) => {
  res.json({
    mensaje: "API de MODAVIBE funcionando",
    version: "1.0",
    rutas: [
      "GET /api/productos         → todos los productos",
      "GET /api/productos/:id     → un producto por ID",
      "GET /api/categorias        → lista de categorías",
    ],
  });
});

// RUTA: Todos los productos (DESDE LA BASE DE DATOS)
app.get("/api/productos", async (req, res) => {
  // "await" significa "espera a que Supabase responda"
  // "select('*')" significa "dame todas las columnas"
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("nombre");

  // Si hay un error, devolvemos un mensaje de error
  if (error) {
    return res
      .status(500)
      .json({ error: "Error al leer productos", detalle: error.message });
  }

  // Si todo bien, devolvemos los productos
  res.json({
    total: data.length,
    productos: data,
  });
});

// RUTA: Un producto por ID
app.get("/api/productos/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", req.params.id) // "eq" = "equal" = busca donde id sea igual
    .single(); // "single" = solo espero 1 resultado

  if (error) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  res.json(data);
});

// RUTA: Productos por categoría
app.get("/api/categorias/:cat", async (req, res) => {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("categoria", req.params.cat)
    .order("precio");

  if (error) {
    return res
      .status(500)
      .json({ error: "Error al filtrar", detalle: error.message });
  }

  res.json({
    categoria: req.params.cat,
    total: data.length,
    productos: data,
  });
});

// RUTA: Lista de categorías únicas
app.get("/api/categorias", async (req, res) => {
  const { data, error } = await supabase.from("products").select("categoria");

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  // Extraer categorías únicas
  const categorias = [...new Set(data.map((p) => p.categoria))];
  res.json({ categorias });
});

/* ============================================================
   ENCENDER EL SERVIDOR
   ============================================================ */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("");
  console.log("========================================");
  console.log("   MODAVIBE API — Servidor activo");
  console.log(`   http://localhost:${PORT}`);
  console.log("========================================");
  console.log("");
  console.log("Rutas disponibles:");
  console.log(`  GET http://localhost:${PORT}/api/productos`);
  console.log(`  GET http://localhost:${PORT}/api/productos/MV-001`);
  console.log(`  GET http://localhost:${PORT}/api/categorias`);
  console.log(`  GET http://localhost:${PORT}/api/categorias/tenis`);
  console.log("");
  console.log("Presiona Ctrl+C para detener");
});
