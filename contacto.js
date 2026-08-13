document.addEventListener("DOMContentLoaded", () => {
    const elementos = document.querySelectorAll(".animar");

    if ("IntersectionObserver" in window) {
        const observador = new IntersectionObserver((entradas, observer) => {
            entradas.forEach(entrada => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add("visible");
                    observer.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.12 });

        elementos.forEach(elemento => observador.observe(elemento));
    } else {
        elementos.forEach(elemento => elemento.classList.add("visible"));
    }

    const formulario = document.getElementById("formulario-contacto");

    if (!formulario) return;

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();

        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        const nombre = document.getElementById("nombre-contacto").value.trim();
        const correo = document.getElementById("correo-contacto").value.trim();
        const telefono = document.getElementById("telefono-contacto").value.trim();
        const asunto = document.getElementById("asunto-contacto").value;
        const mensaje = document.getElementById("mensaje-contacto").value.trim();

        const numeroWhatsApp = "5215512345678";

        const texto = `Hola, me comunico desde la página del restaurante.

Nombre: ${nombre}
Correo: ${correo}
Teléfono: ${telefono || "No proporcionado"}
Asunto: ${asunto}

Mensaje:
${mensaje}`;

        const url = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(texto)}`;
        window.open(url, "_blank", "noopener,noreferrer");
    });
});
