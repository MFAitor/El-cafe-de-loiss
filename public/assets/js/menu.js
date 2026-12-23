/**
 * Pinta la carta a partir de public/data/productos.js.
 * Los textos visibles salen de locales/es.json.
 * Las clases visuales viven en src/input.css.
 */

import { productos } from "../../data/productos.js";
import { cargarTextos, t, valor } from "./i18n.js";

const menu = document.querySelector("#menu");
const pestanas = document.querySelector("#categorias");

const iconos = {
  tostas: "utensils",
  cafeteria: "coffee",
  bolleria: "croissant",
};

function texto(ruta) {
  const encontrado = valor(ruta);
  return typeof encontrado === "string" && encontrado.trim() !== "" ? encontrado : null;
}

function formatearPrecio(producto) {
  if (typeof producto.precioTexto === "string" && producto.precioTexto.trim() !== "") {
    return t(`precios.${producto.precioTexto}`);
  }

  const formato = new Intl.NumberFormat(valor("formato.locale"), {
    style: "currency",
    currency: valor("formato.moneda"),
  });
  return formato.format(producto.precio);
}

function esProductoValido(producto) {
  if (!producto || typeof producto !== "object") return false;

  const imagenValida = producto.imagen == null || typeof producto.imagen === "string";
  const precioNumero = typeof producto.precio === "number" && Number.isFinite(producto.precio);
  const precioTexto =
    typeof producto.precioTexto === "string" && texto(`precios.${producto.precioTexto}`) !== null;
  const etiquetaValida = producto.etiqueta == null || texto(`etiquetas.${producto.etiqueta}`) !== null;
  const anchoValido = producto.ancho == null || producto.ancho === "completo";
  const varianteValida = producto.variante == null || producto.variante === "pack";
  const enlaceValido =
    producto.enlace == null ||
    (typeof producto.enlace === "object" &&
      typeof producto.enlace.href === "string" &&
      texto(`enlacesProducto.${producto.enlace.texto}`) !== null);

  return (
    typeof producto.id === "string" &&
    producto.id.trim() !== "" &&
    texto(`productos.${producto.id}.nombre`) !== null &&
    (precioNumero || precioTexto) &&
    (producto.precio == null || precioNumero) &&
    typeof producto.categoria === "string" &&
    texto(`categorias.${producto.categoria}`) !== null &&
    imagenValida &&
    typeof producto.disponible === "boolean" &&
    etiquetaValida &&
    anchoValido &&
    varianteValida &&
    enlaceValido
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

function tieneImagen(producto) {
  return typeof producto.imagen === "string" && producto.imagen.trim() !== "";
}

function crearIcono(nombre) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icono icono--xs");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const uso = document.createElementNS("http://www.w3.org/2000/svg", "use");
  uso.setAttribute("href", `/assets/images/iconos.svg#${nombre}`);
  svg.append(uso);
  return svg;
}

function crearPestana(grupo, activa) {
  const boton = document.createElement("button");
  const id = grupo.categoria;
  const icono = iconos[id];

  boton.type = "button";
  boton.id = `tab-${id}`;
  boton.className = activa ? "pestana pestana--activa" : "pestana";
  boton.dataset.categoria = id;
  boton.setAttribute("role", "tab");
  boton.setAttribute("aria-selected", String(activa));
  boton.setAttribute("aria-controls", `menu-${id}`);

  if (icono) boton.append(crearIcono(icono));
  boton.append(document.createTextNode(t(`categorias.${id}`)));
  return boton;
}

function agregarLineas(contenedor, producto) {
  for (const clave of ["descripcion", "extra"]) {
    const contenido = texto(`productos.${producto.id}.${clave}`);
    if (!contenido) continue;

    const parrafo = document.createElement("p");
    parrafo.className = "plato__desc";
    parrafo.textContent = contenido;
    contenedor.append(parrafo);
  }
}

function crearTarjeta(producto) {
  const articulo = document.createElement("article");
  const cuerpo = document.createElement("div");
  const nombre = document.createElement("h3");
  const precio = document.createElement("p");
  const nombreTexto = t(`productos.${producto.id}.nombre`);

  nombre.className = producto.variante === "pack" ? "plato__nombre plato__nombre--grande" : "plato__nombre";
  nombre.textContent = nombreTexto;
  precio.className = producto.variante === "pack" ? "plato__precio plato__precio--grande" : "plato__precio";
  precio.textContent = formatearPrecio(producto);

  if (producto.variante === "pack") {
    const cabecera = document.createElement("div");
    cabecera.className = "plato__cabecera";
    cabecera.append(nombre, precio);
    cuerpo.append(cabecera);
    agregarLineas(cuerpo, producto);
    articulo.className = "plato plato--pack";
    articulo.append(cuerpo);

    if (producto.enlace) {
      const enlace = document.createElement("a");
      enlace.className = "plato__enlace";
      enlace.href = producto.enlace.href;
      enlace.textContent = t(`enlacesProducto.${producto.enlace.texto}`);
      enlace.append(crearIcono("arrow-right"));
      articulo.append(enlace);
    }

    return articulo;
  }

  const fila = document.createElement("div");
  const titulo = document.createElement("div");
  fila.className = "plato__fila";
  cuerpo.className = "plato__cuerpo";
  titulo.append(nombre);

  if (typeof producto.etiqueta === "string" && producto.etiqueta.trim() !== "") {
    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta";
    etiqueta.textContent = t(`etiquetas.${producto.etiqueta}`);
    titulo.className = "plato__titulo";
    titulo.append(etiqueta);
  }

  cuerpo.append(titulo);
  agregarLineas(cuerpo, producto);
  fila.append(cuerpo, precio);
  articulo.className = producto.ancho === "completo" ? "plato plato--ancho" : "plato";
  articulo.append(fila);

  if (!tieneImagen(producto)) return articulo;

  const imagen = document.createElement("img");
  imagen.src = producto.imagen;
  imagen.alt = nombreTexto;
  imagen.loading = "lazy";
  imagen.decoding = "async";
  imagen.className = "plato__foto";
  imagen.addEventListener("error", () => imagen.remove());
  articulo.prepend(imagen);
  return articulo;
}

function crearPanel(grupo, oculto) {
  const panel = document.createElement("div");
  const id = grupo.categoria;

  panel.id = `menu-${id}`;
  panel.className = "carta-rejilla";
  panel.dataset.categoria = id;
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", `tab-${id}`);
  panel.hidden = oculto;

  for (const producto of grupo.productos) {
    panel.append(crearTarjeta(producto));
  }

  return panel;
}

function mensajeVacio() {
  const parrafo = document.createElement("p");
  parrafo.className = "carta-vacia";
  parrafo.textContent = t("carta.vacia");
  return parrafo;
}

function activarCategoria(id) {
  pestanas.querySelectorAll(".pestana").forEach((pestana) => {
    const activa = pestana.dataset.categoria === id;
    pestana.classList.toggle("pestana--activa", activa);
    pestana.setAttribute("aria-selected", String(activa));
  });

  menu.querySelectorAll(".carta-rejilla").forEach((panel) => {
    panel.hidden = panel.dataset.categoria !== id;
  });
}

function renderizarCarta(lista) {
  const visibles = lista.filter((producto) => producto.disponible);
  const grupos = agruparPorCategoria(visibles);

  pestanas.replaceChildren();
  menu.replaceChildren();
  pestanas.classList.toggle("oculto", grupos.length === 0);

  if (grupos.length === 0) {
    menu.append(mensajeVacio());
    return;
  }

  grupos.forEach((grupo, indice) => {
    pestanas.append(crearPestana(grupo, indice === 0));
    menu.append(crearPanel(grupo, indice !== 0));
  });
}

if (menu && pestanas) {
  await cargarTextos();
  const carta = productosValidos(productos);

  pestanas.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-categoria]");
    if (!boton) return;
    activarCategoria(boton.dataset.categoria);
  });

  renderizarCarta(carta);
}
