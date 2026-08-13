"use strict";

const botonOrdenarInicio = document.querySelector(".boton-ordenar");

if (botonOrdenarInicio) {
    botonOrdenarInicio.addEventListener("click", () => {
        window.location.href = "menu.html";
    });
}
