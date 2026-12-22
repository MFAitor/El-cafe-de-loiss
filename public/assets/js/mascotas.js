/**
 * Pinta la galería de la sección Pet Friendly.
 * Los datos viven en public/data/mascotas.js y las fotos en assets/images/mascotas.
 * Los textos visibles salen de locales/es.json.
 */

import { mascotas } from "../../data/mascotas.js";
import { cargarTextos, t, valor } from "./i18n.js";

const bloque = document.querySelector("#mascotas-bloque");
const lista = document.querySelector("#mascotas");

function texto(ruta) {
  const encontrado = valor(ruta);
  return typeof encontrado === "string" && encontrado.trim() !== "" ? encontrado : null;
}

function esMascotaValida(mascota) {
  if (!mascota || typeof mascota !== "object") return false;

  return (
    typeof mascota.id === "string" &&
    mascota.id.trim() !== "" &&
    typeof mascota.imagen === "string" &&
    mascota.imagen.trim() !== "" &&
    texto(`mascotas.${mascota.id}.nombre`) !== null
  );
}

function mascotasValidas(listaMascotas) {
  const ids = new Set();

  return listaMascotas.filter((mascota) => {
    if (!esMascotaValida(mascota)) {
      console.warn("Mascota omitida: no cumple el formato.", mascota);
      return false;
    }

    if (ids.has(mascota.id)) {
      console.warn(`Mascota omitida: id duplicado "${mascota.id}".`);
      return false;
    }

    ids.add(mascota.id);
    return true;
  });
}

function crearTarjeta(mascota) {
  const item = document.createElement("li");
  const imagen = document.createElement("img");
  const cuerpo = document.createElement("div");
  const nombre = document.createElement("h4");
  const nombreTexto = t(`mascotas.${mascota.id}.nombre`);
  const descripcion = texto(`mascotas.${mascota.id}.descripcion`);

  item.className = "mascota";
  imagen.className = "mascota__foto";
  imagen.src = mascota.imagen;
  imagen.alt = nombreTexto;
  imagen.loading = "lazy";
  imagen.decoding = "async";
  imagen.addEventListener("error", () => imagen.remove());

  cuerpo.className = "mascota__cuerpo";
  nombre.className = "mascota__nombre";
  nombre.textContent = nombreTexto;
  cuerpo.append(nombre);

  if (descripcion) {
    const parrafo = document.createElement("p");
    parrafo.className = "mascota__desc";
    parrafo.textContent = descripcion;
    cuerpo.append(parrafo);
  }

  item.append(imagen, cuerpo);
  return item;
}

if (bloque && lista) {
  await cargarTextos();
  const visibles = mascotasValidas(mascotas);

  if (visibles.length === 0) {
    bloque.hidden = true;
  } else {
    lista.replaceChildren(...visibles.map(crearTarjeta));
  }
}
