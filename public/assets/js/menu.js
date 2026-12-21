/**
 * Pinta la carta a partir de una lista de productos.
 *
 * El origen actual es data/productos.js. Cuando exista un backend, la lista
 * puede llegar de una API: renderizarCarta() seguiría igual.
 */

import { productos } from "../../data/productos.js";

const menu = document.querySelector("#menu");
const barraCategorias = document.querySelector("#barra-categorias");
const navegacion = document.querySelector("#categorias");

const formatoEuro = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

const claseBoton =
  "shrink-0 rounded-full px-3 py-1.5 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function formatearPrecio(precio) {
  return formatoEuro.format(precio);
}

function esProductoValido(producto) {
  if (!producto || typeof producto !== "object") return false;

  const imagenValida = producto.imagen == null || typeof producto.imagen === "string";

  return (
    typeof producto.id === "string" &&
    producto.id.trim() !== "" &&
    typeof producto.nombre === "string" &&
    typeof producto.descripcion === "string" &&
    typeof producto.precio === "number" &&
    Number.isFinite(producto.precio) &&
    typeof producto.categoria === "string" &&
    producto.categoria.trim() !== "" &&
    imagenValida &&
    typeof producto.disponible === "boolean"
  );
}

function productosValidos(lista) {
  const ids = new Set();

  return lista.filter((producto) => {
    if (!esProductoValido(producto)) {
      console.warn("Producto omitido: no cumple el formato.", producto);
      return false;
    }

    if (ids.has(producto.id)) {
      console.warn(`Producto omitido: id duplicado "${producto.id}".`);
      return false;
    }

    ids.add(producto.id);
    return true;
  });
}

function agruparPorCategoria(lista) {
  const grupos = [];
  const indice = new Map();

  for (const producto of lista) {
    if (!indice.has(producto.categoria)) {
      const grupo = { categoria: producto.categoria, productos: [] };
      indice.set(producto.categoria, grupo);
      grupos.push(grupo);
    }

    indice.get(producto.categoria).productos.push(producto);
  }

  return grupos;
}

function identificador(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function tieneImagen(producto) {
  return typeof producto.imagen === "string" && producto.imagen.trim() !== "";
}

function aplicarTarjetaSinImagen(articulo, cuerpo) {
  articulo.className = "rounded-2xl border-l-4 border-brand bg-white p-4 shadow-sm";
  cuerpo.className = "";
}

function crearTarjeta(producto) {
  const articulo = document.createElement("article");
  const cuerpo = document.createElement("div");
  const fila = document.createElement("div");
  const nombre = document.createElement("h3");
  const precio = document.createElement("p");
  const descripcion = document.createElement("p");

  fila.className = "flex items-start justify-between gap-3";
  nombre.className = "text-base font-semibold leading-snug";
  nombre.textContent = producto.nombre;
  precio.className = "shrink-0 text-base font-semibold text-brand";
  precio.textContent = formatearPrecio(producto.precio);
  descripcion.className = "mt-1 text-sm leading-relaxed text-stone-600";
  descripcion.textContent = producto.descripcion;

  fila.append(nombre, precio);
  cuerpo.append(fila, descripcion);

  if (tieneImagen(producto)) {
    const imagen = document.createElement("img");
    imagen.src = producto.imagen;
    imagen.alt = producto.nombre;
    imagen.loading = "lazy";
    imagen.decoding = "async";
    imagen.className = "aspect-[4/3] w-full object-cover";
    imagen.addEventListener("error", () => {
      imagen.remove();
      aplicarTarjetaSinImagen(articulo, cuerpo);
    });

    articulo.className = "overflow-hidden rounded-2xl bg-white shadow-sm";
    cuerpo.className = "p-4";
    articulo.append(imagen, cuerpo);
    return articulo;
  }

  aplicarTarjetaSinImagen(articulo, cuerpo);
  articulo.append(cuerpo);
  return articulo;
}

function crearSeccion(grupo) {
  const seccion = document.createElement("section");
  const titulo = document.createElement("h2");
  const rejilla = document.createElement("div");

  seccion.id = `categoria-${identificador(grupo.categoria)}`;
  titulo.className = "mb-3 text-lg font-semibold";
  titulo.textContent = grupo.categoria;
  rejilla.className = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3";

  for (const producto of grupo.productos) {
    rejilla.append(crearTarjeta(producto));
  }

  seccion.append(titulo, rejilla);
  return seccion;
}

function mensajeVacio(cartaVacia) {
  const parrafo = document.createElement("p");
  parrafo.className = "rounded-2xl bg-white p-6 text-center text-sm leading-relaxed text-stone-600 shadow-sm";
  parrafo.textContent = cartaVacia
    ? "No hay productos disponibles. Añádelos en data/productos.js y recarga la página."
    : "No hay productos en esta categoría.";
  return parrafo;
}

function renderizarCategorias(grupos, categoriaActiva) {
  barraCategorias.classList.toggle("hidden", grupos.length === 0);
  navegacion.replaceChildren();

  if (grupos.length === 0) return;

  const categorias = ["todas", ...grupos.map((grupo) => grupo.categoria)];

  for (const categoria of categorias) {
    const boton = document.createElement("button");
    const activo = categoria === categoriaActiva;

    boton.type = "button";
    boton.dataset.categoria = categoria;
    boton.className = activo ? `${claseBoton} bg-brand text-white` : `${claseBoton} bg-white text-stone-700`;
    boton.setAttribute("aria-pressed", String(activo));
    boton.textContent = categoria === "todas" ? "Todas" : categoria;
    navegacion.append(boton);
  }
}

function renderizarCarta(lista, categoriaActiva = "todas") {
  const visibles = lista.filter((producto) => producto.disponible);
  const grupos = agruparPorCategoria(visibles);
  const gruposEnPantalla =
    categoriaActiva === "todas"
      ? grupos
      : grupos.filter((grupo) => grupo.categoria === categoriaActiva);

  renderizarCategorias(grupos, categoriaActiva);
  menu.replaceChildren();

  if (gruposEnPantalla.length === 0) {
    menu.append(mensajeVacio(visibles.length === 0));
    return;
  }

  for (const grupo of gruposEnPantalla) {
    menu.append(crearSeccion(grupo));
  }
}

if (menu && barraCategorias && navegacion) {
  const carta = productosValidos(productos);

  navegacion.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-categoria]");
    if (!boton) return;
    renderizarCarta(carta, boton.dataset.categoria);
  });

  renderizarCarta(carta);
}
