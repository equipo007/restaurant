"use strict";

const NUMERO_WHATSAPP = "5215512345678";

const botonesCategorias = document.querySelectorAll(".categoria");
const platos = document.querySelectorAll(".plato");
const botonesOrdenar = document.querySelectorAll(".boton-ordenar");

botonesCategorias.forEach((boton) => {
    boton.addEventListener("click", () => {
        botonesCategorias.forEach((otroBoton) => {
            otroBoton.classList.remove("activa");
        });

        boton.classList.add("activa");
        const filtro = boton.dataset.filtro;

        platos.forEach((plato) => {
            const categoria = plato.dataset.categoria;
            plato.hidden = !(filtro === "todos" || filtro === categoria);
        });
    });
});

botonesOrdenar.forEach((boton) => {
    boton.addEventListener("click", () => {
        const producto = boton.dataset.producto || "Producto";
        const precio = boton.dataset.precio || "";
        const mensaje = `Hola, quiero ordenar ${producto}. Precio: ${precio}.`;
        const url = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
        window.open(url, "_blank", "noopener,noreferrer");
    });
});
