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

            const { nombre, apellido, dni, turno, curso, anio_curso, fecha_nacimiento, fecha_ingreso, telefono, materias } = req.body;

            // 1. Validamos PRIMERO que no falte ningún dato
            if (!nombre || !apellido || !dni || !turno || !curso || !anio_curso, fecha_nacimiento, fecha_ingreso, telefono, materias) {
                return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
            }

            // 2. Guardamos UNICAMENTE UNA VEZ usando req.body
            const nuevoDocente = await Docente.create({ nombre, apellido, dni, turno, curso, anio_curso, fecha_nacimiento, fecha_ingreso });

            // 3. Respondemos con status 201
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
            let sql = `SELECT * FROM docentes`;
            let params = [];

            if (anio) {
                sql += ` WHERE anio_curso LIKE ?`;
                params.push(`%${anio}%`);
            }

            const [rows] = await db.query(sql, params);
            res.status(200).json(rows);
        } catch (error) {
            console.error("🔴 Error en getDocentesPorAnio:", error);
        }
    }
};

module.exports = docenteController;