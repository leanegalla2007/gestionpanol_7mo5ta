const Novedad = require('../models/Novedad');

const novedadController = {
    getPorDocente: async (req, res) => {
        try {
            const { docenteId } = req.params;
            const novedades = await Novedad.getByDocenteId(docenteId);
            res.status(200).json(novedades);
        } catch (error) {
            console.error('Error al obtener novedades:', error);
            res.status(500).json({ error: error.message });
        }
    },

    crear: async (req, res) => {
        try {
            const { docente_id, tipo, fecha, motivo } = req.body;
            if (!docente_id || !tipo || !fecha || !motivo) {
                return res.status(400).json({ message: 'Todos los campos de la novedad son obligatorios.' });
            }
            const nueva = await Novedad.create({ docente_id, tipo, fecha, motivo });
            res.status(201).json(nueva);
        } catch (error) {
            console.error('Error al crear novedad:', error);
            res.status(500).json({ error: error.message });
        }
    },

    eliminar: async (req, res) => {
        try {
            const { id } = req.params;
            const eliminada = await Novedad.delete(id);
            if (!eliminada) {
                return res.status(404).json({ message: 'Novedad no encontrada.' });
            }
            res.status(200).json({ message: 'Novedad eliminada.' });
        } catch (error) {
            console.error('Error al eliminar novedad:', error);
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = novedadController;