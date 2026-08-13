"use strict";

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const carpetaPublic = path.join(__dirname, "public");
const carpetaReservas = path.join(__dirname, "reservas");

fs.mkdirSync(carpetaReservas, { recursive: true });

app.disable("x-powered-by");
app.use(express.static(carpetaPublic));
app.use("/reservas", express.static(carpetaReservas));

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    },
    fileFilter: (req, file, callback) => {
        if (file.mimetype !== "application/pdf") {
            return callback(new Error("Solo se permiten archivos PDF."));
        }
        callback(null, true);
    }
});

app.get("/api/status", (req, res) => {
    res.json({ ok: true, mensaje: "Servidor del restaurante funcionando" });
});

app.post("/api/reservas", upload.single("archivo"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ ok: false, error: "No se recibió el PDF." });
        }

        let codigo = String(req.body.codigo || "").trim();
        codigo = codigo.replace(/[^A-Za-z0-9-_]/g, "");

        if (!codigo) {
            return res.status(400).json({ ok: false, error: "No se recibió un código de reservación válido." });
        }

        const nombreArchivo = `${codigo}.pdf`;
        const rutaArchivo = path.join(carpetaReservas, nombreArchivo);
        fs.writeFileSync(rutaArchivo, req.file.buffer);

        const baseURL = process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get("host")}`;
        const url = `${baseURL}/reservas/${encodeURIComponent(nombreArchivo)}`;

        console.log(`Reservación guardada: ${codigo}`);
        console.log(`PDF: ${url}`);

        return res.json({
            ok: true,
            codigo,
            archivo: nombreArchivo,
            url
        });
    } catch (error) {
        console.error("Error guardando reservación:", error);
        return res.status(500).json({ ok: false, error: "No se pudo guardar la reservación." });
    }
});

app.use((error, req, res, next) => {
    console.error("Error del servidor:", error);
    res.status(400).json({
        ok: false,
        error: error.message || "Error desconocido."
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log("======================================");
    console.log(`Servidor: http://localhost:${PORT}`);
    console.log(`Inicio: http://localhost:${PORT}/index.html`);
    console.log(`Menú: http://localhost:${PORT}/menu.html`);
    console.log(`Reservaciones: http://localhost:${PORT}/reservaciones.html`);
    console.log("======================================");
});
