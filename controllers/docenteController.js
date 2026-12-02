// src/controllers/docenteController.js
const Docente = require('../models/Docente');
const db = require('../config/db');

const docenteController = {
    getAllDocentes: async (req, res) => {
        try {
            const docentes = await Docente.getAll();
            res.status(200).json(docentes);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    createDocente: async (req, res) => {
    try {
        console.log("-> BODY RECIBIDO EN DOCENTES:", req.body);

        const {
            nombre,
            apellido,
            dni,
            turno = null,
            curso = null,
            anio_curso = null,
            fecha_nacimiento = null,
            fecha_ingreso = null,
            telefono = null,
            materias = null
        } = req.body;

        // Validamos solo los datos mínimos obligatorios
        if (!nombre || !apellido || !dni) {
            return res.status(400).json({ message: 'Nombre, apellido y DNI son obligatorios.' });
        }

        const datosDocente = {
            nombre: String(nombre).trim(),
            apellido: String(apellido).trim(),
            dni: String(dni).trim(),
            turno: turno || null,
            curso: curso || null,
            anio_curso: anio_curso || null,
            fecha_nacimiento: fecha_nacimiento || null,
            fecha_ingreso: fecha_ingreso || null,
            telefono: telefono || null,
            materias: materias || null
        };

        const nuevoDocente = await Docente.create(datosDocente);

        return res.status(201).json({ message: 'Docente registrado con éxito', docente: nuevoDocente });

    } catch (error) {
        console.error("🔴 ERROR EXACTO AL CREAR DOCENTE:", error);
        if (error.code === 'ER_DUP_ENTRY' || error.errno === 1062 || (error.message && error.message.includes('Duplicate entry'))) {
            return res.status(400).json({ error: 'El DNI ingresado ya se encuentra registrado en el sistema.' });
        }
        return res.status(500).json({ error: error.message });
    }
},

getDocentesPorAnio: async (req, res) => {
        try {
            const { anio } = req.params;
            let sql = `
                SELECT
                    d.*,
                    COUNT(dn.id) AS cantidad_novedades
                FROM docentes d
                LEFT JOIN docente_novedades dn ON dn.docente_id = d.id
            `;
            let params = [];

            if (anio) {
                sql += ` WHERE d.anio_curso LIKE ?`;
                params.push(`%${anio}%`);
            }

            sql += ` GROUP BY d.id ORDER BY d.id DESC`;

            const [rows] = await db.query(sql, params);
            res.status(200).json(rows);
        } catch (error) {
            console.error("🔴 Error en getDocentesPorAnio:", error);
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = docenteController;