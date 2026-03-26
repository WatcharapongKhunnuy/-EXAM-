const db = require('../config/database');

exports.getAllFeeding = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT df.*, p.pond_name 
            FROM daily_feeding df 
            JOIN ponds p ON df.pond_id = p.pond_id 
            ORDER BY df.feeding_date DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createFeeding = async (req, res) => {
    try {
        const { pond_id, feeding_date, feed_quantity, feed_cost, feed_stage } = req.body;
        const [result] = await db.query(
            'INSERT INTO daily_feeding (pond_id, feeding_date, feed_quantity, feed_cost, feed_stage) VALUES (?, ?, ?, ?, ?)',
            [pond_id, feeding_date, feed_quantity, feed_cost, feed_stage]
        );
        res.status(201).json({ success: true, feeding_id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getFeedingByPondId = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT * FROM daily_feeding 
            WHERE pond_id = ? 
            ORDER BY feeding_date DESC 
            LIMIT 10
        `, [id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteFeeding = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM daily_feeding WHERE feeding_id = ?', [id]);
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
