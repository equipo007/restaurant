"use strict";

const API_RESERVAS = "/api/reservas";

const formulario = document.getElementById("formulario-reserva");
const botonReserva = document.getElementById("boton-reservar");
const textoBoton = document.getElementById("texto-boton");
const iconoBoton = document.getElementById("icono-boton");
const resultado = document.getElementById("resultado-reserva");
const cargando = document.getElementById("cargando");
const estadoReserva = document.getElementById("estado-reserva");
const qrReserva = document.getElementById("qr-reserva");
const codigoReserva = document.getElementById("codigo-reserva");
const botonPDF = document.getElementById("boton-pdf");

let urlPDFPublica = null;

if (formulario) {
    const fechaInput = document.getElementById("fecha");

    const hoy = new Date();
    fechaInput.min = [
        hoy.getFullYear(),
        String(hoy.getMonth() + 1).padStart(2, "0"),
        String(hoy.getDate()).padStart(2, "0")
    ].join("-");

    function generarCodigo() {
        const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let codigo = "RES-";

        for (let i = 0; i < 6; i += 1) {
            codigo += caracteres[Math.floor(Math.random() * caracteres.length)];
        }

        return codigo;
    }

    function formatearFecha(fecha) {
        const [anio, mes, dia] = fecha.split("-");
        return `${dia}/${mes}/${anio}`;
    }

    function validarDependencias() {
        if (typeof QRCode === "undefined") {
            throw new Error("No cargó la librería QRCode.");
        }

        if (!window.jspdf || !window.jspdf.jsPDF) {
            throw new Error("No cargó la librería jsPDF.");
        }
    }

    async function generarImagenQR(texto) {
        const temporal = document.createElement("div");
        temporal.style.position = "fixed";
        temporal.style.left = "-9999px";
        temporal.style.top = "-9999px";
        document.body.appendChild(temporal);

        try {
            new QRCode(temporal, {
                text: texto,
                width: 240,
                height: 240,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.M
            });

            await new Promise((resolve) => setTimeout(resolve, 150));

            const canvas = temporal.querySelector("canvas");
            if (canvas) {
                return canvas.toDataURL("image/png");
            }

            const imagen = temporal.querySelector("img");
            if (imagen && imagen.src) {
                return imagen.src;
            }

            throw new Error("No se pudo convertir el QR en imagen.");
        } finally {
            temporal.remove();
        }
    }

    function mostrarQR(url) {
        qrReserva.innerHTML = "";

        new QRCode(qrReserva, {
            text: url,
            width: 220,
            height: 220,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.M
        });
    }

    function crearPDF(datos, imagenQR = null) {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

        pdf.setFillColor(7, 7, 7);
        pdf.rect(0, 0, 210, 297, "F");

        pdf.setDrawColor(201, 169, 110);
        pdf.setLineWidth(0.8);
        pdf.rect(10, 10, 190, 277);
        pdf.setLineWidth(0.2);
        pdf.rect(14, 14, 182, 269);

        pdf.setFont("times", "normal");
        pdf.setTextColor(201, 169, 110);
        pdf.setFontSize(28);
        pdf.text("RESTAURANTE", 105, 38, { align: "center" });
        pdf.setFontSize(9);
        pdf.text("COCINA DE AUTOR", 105, 48, { align: "center" });
        pdf.line(60, 57, 150, 57);

        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(26);
        pdf.text("RESERVACIÓN", 105, 75, { align: "center" });

        pdf.setTextColor(201, 169, 110);
        pdf.setFontSize(11);
        pdf.text("CONFIRMACIÓN DE MESA", 105, 85, { align: "center" });

        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(180, 180, 180);
        pdf.setFontSize(9);
        pdf.text("RESERVACIÓN A NOMBRE DE", 105, 103, { align: "center" });

        pdf.setFont("times", "italic");
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(21);
        const nombreCortado = pdf.splitTextToSize(datos.nombre, 150);
        pdf.text(nombreCortado, 105, 116, { align: "center" });

        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(201, 169, 110);
        pdf.setFontSize(9);
        pdf.text("CÓDIGO DE RESERVACIÓN", 35, 140);

        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(17);
        pdf.text(datos.codigo, 35, 151);

        const informacion = [
            ["FECHA", datos.fecha],
            ["HORA", datos.hora],
            ["PERSONAS", datos.personas],
            ["TELÉFONO", datos.telefono]
        ];

        let y = 173;
        informacion.forEach(([titulo, valor]) => {
            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(201, 169, 110);
            pdf.setFontSize(8);
            pdf.text(titulo, 35, y);

            pdf.setTextColor(240, 240, 240);
            pdf.setFontSize(11);
            pdf.text(String(valor), 35, y + 7);
            y += 20;
        });

        if (imagenQR) {
            pdf.setFillColor(255, 255, 255);
            pdf.roundedRect(125, 140, 55, 55, 3, 3, "F");
            pdf.addImage(imagenQR, "PNG", 130, 145, 45, 45);
            pdf.setTextColor(201, 169, 110);
            pdf.setFontSize(7);
            pdf.text("ESCANEA PARA ABRIR EL PDF", 152.5, 202, { align: "center" });
        }

        if (datos.comentarios) {
            pdf.setTextColor(201, 169, 110);
            pdf.setFontSize(8);
            pdf.text("PETICIÓN ESPECIAL", 120, 215);

            pdf.setTextColor(190, 190, 190);
            pdf.setFontSize(9);
            const comentario = pdf.splitTextToSize(datos.comentarios, 60);
            pdf.text(comentario, 120, 224);
        }

        pdf.setDrawColor(201, 169, 110);
        pdf.line(55, 263, 155, 263);
        pdf.setTextColor(201, 169, 110);
        pdf.setFontSize(8);
        pdf.text("Presenta esta reservación al llegar al restaurante", 105, 273, { align: "center" });

        return pdf;
    }

    async function subirPDF(blob, codigo) {
        const archivo = new File([blob], `${codigo}.pdf`, { type: "application/pdf" });
        const datos = new FormData();
        datos.append("codigo", codigo);
        datos.append("archivo", archivo);

        const respuesta = await fetch(API_RESERVAS, {
            method: "POST",
            body: datos
        });

        const contenido = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(contenido.error || "No se pudo guardar el PDF.");
        }

        if (!contenido.url) {
            throw new Error("El servidor no devolvió la URL del PDF.");
        }

        return contenido.url;
    }

    function descargarPDF(blob, codigo) {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = `${codigo}.pdf`;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        const codigo = generarCodigo();
        const datos = {
            codigo,
            nombre: document.getElementById("nombre").value.trim(),
            telefono: document.getElementById("telefono").value.trim(),
            fecha: formatearFecha(document.getElementById("fecha").value),
            hora: document.getElementById("hora").value,
            personas: document.getElementById("personas").value,
            comentarios: document.getElementById("comentarios").value.trim()
        };

        botonReserva.disabled = true;
        textoBoton.textContent = "PROCESANDO...";
        iconoBoton.textContent = "";
        resultado.classList.add("visible");
        cargando.style.display = "block";
        qrReserva.innerHTML = "";
        codigoReserva.textContent = "";
        botonPDF.hidden = true;
        urlPDFPublica = null;

        try {
            validarDependencias();

            estadoReserva.textContent = "Preparando reservación...";
            const provisional = crearPDF(datos);
            const blobProvisional = provisional.output("blob");

            estadoReserva.textContent = "Guardando reservación...";
            urlPDFPublica = await subirPDF(blobProvisional, codigo);

            estadoReserva.textContent = "Generando QR...";
            const imagenQR = await generarImagenQR(urlPDFPublica);

            estadoReserva.textContent = "Finalizando PDF...";
            const definitivo = crearPDF(datos, imagenQR);
            const blobDefinitivo = definitivo.output("blob");

            await subirPDF(blobDefinitivo, codigo);
            mostrarQR(urlPDFPublica);
            descargarPDF(blobDefinitivo, codigo);

            cargando.style.display = "none";
            estadoReserva.textContent = "RESERVACIÓN GENERADA";
            codigoReserva.textContent = `Código: ${codigo}`;
            textoBoton.textContent = "RESERVACIÓN SOLICITADA";
            iconoBoton.textContent = "✓";
            botonPDF.hidden = false;
        } catch (error) {
            console.error("Error generando reservación:", error);
            cargando.style.display = "none";
            estadoReserva.textContent = "NO SE PUDO GENERAR";
            codigoReserva.textContent = error.message;
            textoBoton.textContent = "INTENTAR DE NUEVO";
            iconoBoton.textContent = "↻";
            botonReserva.disabled = false;
        }
    });

    botonPDF.addEventListener("click", () => {
        if (urlPDFPublica) {
            window.open(urlPDFPublica, "_blank", "noopener,noreferrer");
        }
    });
}
