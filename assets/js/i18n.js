/**
 * Carga el único idioma activo y rellena los elementos con data-i18n.
 * Para añadir un idioma, crea locales/en.json con las mismas claves y cambia IDIOMA.
 */

const IDIOMA = "es";

let textos = null;
let carga = null;

function leer(ruta) {
  return ruta.split(".").reduce((nodo, clave) => {
    if (nodo && typeof nodo === "object" && Object.prototype.hasOwnProperty.call(nodo, clave)) {
      return nodo[clave];
    }
    return undefined;
  }, textos);
}

function sustituir(valor, variables) {
  return valor.replace(/\{(\w+)\}/g, (_, nombre) => (variables[nombre] == null ? "" : String(variables[nombre])));
}

export function cargarTextos() {
  if (!carga) {
    carga = fetch(`/locales/${IDIOMA}.json`, { cache: "no-store" }).then((respuesta) => {
      if (!respuesta.ok) {
        throw new Error(`No se pudo cargar /locales/${IDIOMA}.json`);
      }
      return respuesta.json();
    }).then((datos) => {
      textos = datos;
      return datos;
    });
  }
  return carga;
}

export function valor(ruta) {
  return leer(ruta);
}

export function t(ruta, variables = {}) {
  const encontrado = leer(ruta);
  if (typeof encontrado !== "string") {
    console.warn(`Texto no encontrado: ${ruta}`);
    return "";
  }
  return sustituir(encontrado, variables);
}

const ATRIBUTOS = [
  ["data-i18n-alt", "alt"],
  ["data-i18n-aria-label", "aria-label"],
  ["data-i18n-title", "title"],
  ["data-i18n-content", "content"],
];

export function aplicar(raiz = document) {
  const variables = { year: String(new Date().getFullYear()) };

  raiz.querySelectorAll("[data-i18n]").forEach((elemento) => {
    elemento.textContent = t(elemento.dataset.i18n, variables);
  });

  for (const [dato, atributo] of ATRIBUTOS) {
    raiz.querySelectorAll(`[${dato}]`).forEach((elemento) => {
      elemento.setAttribute(atributo, t(elemento.getAttribute(dato), variables));
    });
  }
}
