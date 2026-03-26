const db = require('../config/database');

exports.getAllVendors = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vendors ORDER BY vendor_name');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createVendor = async (req, res) => {
    try {
        const { vendor_name, phone_number, address } = req.body;
        const [result] = await db.query(
            'INSERT INTO vendors (vendor_name, phone_number, address) VALUES (?, ?, ?)',
            [vendor_name, phone_number, address]
        );
        res.status(201).json({ success: true, vendor_id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.updateVendor = async (req, res) => {
    try {
        const { id } = req.params;
        const { vendor_name, phone_number, address } = req.body;
        await db.query(
            'UPDATE vendors SET vendor_name = ?, phone_number = ?, address = ? WHERE vendor_id = ?',
            [vendor_name, phone_number, address, id]
        );
        res.json({ success: true, message: 'Updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteVendor = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM vendors WHERE vendor_id = ?', [id]);
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
