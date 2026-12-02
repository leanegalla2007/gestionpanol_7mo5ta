// src/models/Docente.js
const db = require('../config/db');

class Docente {
    // Obtener todos los docentes
    static async getAll() {
    try{
        const [rows] = await db.query(`
        SELECT
            d.*,
            COUNT(dn.id) AS cantidad_novedades
        FROM docentes d
        LEFT JOIN docente_novedades dn ON dn.docente_id = d.id
        GROUP BY d.id
        ORDER BY d.id DESC
    `);
    return rows;
        }catch (error) {
            throw new Error('Error al obtener los docentes: ' + error.message);
        }
    }

    // Buscar un docente por su ID
    static async getById(id) {
        try {
            const [rows] = await db.query('SELECT * FROM docentes WHERE id = ?', [id]);
            return rows[0] || null;
        } catch (error) {
            throw new Error('Error al obtener el docente: ' + error.message);
        }
    }

    // Registrar un nuevo docente
    static async create({nombre, apellido, dni, turno, curso, anio_curso, fecha_nacimiento, fecha_ingreso, telefono, materias}) {
        try {
            const aniosTexto = Array.isArray(anio_curso) ? anio_curso.join(', ') : anio_curso;
            // console.log("Valores exactos a insertar:", [nombre, apellido, dni, turno, curso, anio_curso]);
            const sql = 'INSERT INTO docentes (nombre, apellido, dni, turno, curso, anio_curso, fecha_nacimiento, fecha_ingreso, telefono, materias) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
            const [result] = await db.query(sql, [nombre, apellido, dni, turno, curso, aniosTexto, fecha_nacimiento, fecha_ingreso, telefono, materias]);
            return { id: result.insertId, nombre, apellido, dni, turno, curso, anio_curso: aniosTexto, fecha_ingreso, fecha_nacimiento, telefono, materias};
        } catch (error) {
            throw new Error('Error al crear el docente: ' + error.message);
        }
    }

}

module.exports = Docente;