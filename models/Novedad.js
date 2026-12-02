const db = require('../config/db');

class Novedad {
    static async getByDocenteId(docenteId) {
        const [rows] = await db.query(
            `SELECT id, docente_id, tipo, fecha, motivo
             FROM docente_novedades
             WHERE docente_id = ?
             ORDER BY fecha DESC, id DESC`,
            [docenteId]
        );
        return rows;
    }

    static async create({ docente_id, tipo, fecha, motivo }) {
        const [result] = await db.query(
            `INSERT INTO docente_novedades (docente_id, tipo, fecha, motivo)
             VALUES (?, ?, ?, ?)
             `,
            [docente_id, tipo, fecha, motivo]
        );
        return { id: result.insertId, docente_id, tipo, fecha, motivo };
    }
    
    static async delete(id) {
        const [result] = await db.query(
            'DELETE FROM docente_novedades WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }
}

module.exports = Novedad;