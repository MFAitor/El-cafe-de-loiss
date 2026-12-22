import { aplicar, cargarTextos, t } from "./i18n.js";

await cargarTextos();
aplicar(document);
aplicarTelefono();

function aplicarTelefono() {
  const marcar = t("contacto.marcar");
  const digitos = marcar.replace(/\D/g, "");

  if (marcar) {
    document.querySelectorAll("[data-telefono]").forEach((enlace) => {
      enlace.href = `tel:${marcar}`;
    });
  }

  const mensaje = t("contacto.whatsappMensaje");
  if (digitos && mensaje) {
    document.querySelectorAll("[data-whatsapp]").forEach((enlace) => {
      enlace.href = `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`;
    });
  }
}

const botonMenu = document.querySelector("#abrir-menu");
const menuMovil = document.querySelector("#menu-movil");

function etiquetaMenu(abierto) {
  botonMenu.setAttribute("aria-expanded", String(abierto));
  botonMenu.setAttribute("aria-label", t(abierto ? "nav.cerrarMenu" : "nav.abrirMenu"));
}

if (botonMenu && menuMovil) {
  botonMenu.addEventListener("click", () => {
    etiquetaMenu(menuMovil.classList.toggle("abierto"));
  });

  menuMovil.querySelectorAll(".enlace-movil").forEach((enlace) => {
    enlace.addEventListener("click", () => {
      menuMovil.classList.remove("abierto");
      etiquetaMenu(false);
    });
  });
}
