const db = require('../config/database');

exports.getAllLogs = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT wql.*, p.pond_name
            FROM water_quality_logs wql
            JOIN ponds p ON wql.pond_id = p.pond_id
            ORDER BY wql.record_date DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createLog = async (req, res) => {
    try {
        const { pond_id, temperature, ph_level, hardness, salinity, recorded_by, notes } = req.body;

        if (!pond_id) {
            return res.status(400).json({
                success: false,
                message: 'pond_id is required'
            });
        }

        const safeRecordedBy =
            !recorded_by || String(recorded_by).trim() === '' || String(recorded_by).trim() === '???'
                ? 'system'
                : String(recorded_by).trim();

        const [result] = await db.query(
            `INSERT INTO water_quality_logs
            (pond_id, temperature, ph_level, hardness, salinity, recorded_by, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                pond_id,
                temperature ?? null,
                ph_level ?? null,
                hardness ?? null,
                salinity ?? null,
                safeRecordedBy,
                notes || null
            ]
        );

        res.status(201).json({ success: true, log_id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getLogsByPondId = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT * FROM water_quality_logs 
            WHERE pond_id = ? 
            ORDER BY record_date DESC 
            LIMIT 10
        `, [id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteLog = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM water_quality_logs WHERE log_id = ?', [id]);
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};