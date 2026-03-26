const db = require('../config/database');

exports.getStats = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM v_dashboard_stats');
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getProfitLoss = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM v_pond_profit_loss');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
