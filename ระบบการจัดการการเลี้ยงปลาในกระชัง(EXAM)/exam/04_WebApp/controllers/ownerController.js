const db = require('../config/database');

// Get all owners
exports.getAllOwners = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM owners ORDER BY created_at DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Create owner
exports.createOwner = async (req, res) => {
    try {
        const { owner_name, phone_number, address } = req.body;
        
        if (!owner_name) {
            return res.status(400).json({ success: false, message: 'owner_name is required' });
        }

        const [result] = await db.query(
            'INSERT INTO owners (owner_name, phone_number, address) VALUES (?, ?, ?)',
            [owner_name, phone_number || null, address || null]
        );
        
        res.status(201).json({ success: true, owner_id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update owner
exports.updateOwner = async (req, res) => {
    try {
        const { id } = req.params;
        const { owner_name, phone_number, address } = req.body;
        
        await db.query(
            'UPDATE owners SET owner_name = ?, phone_number = ?, address = ? WHERE owner_id = ?',
            [owner_name, phone_number, address, id]
        );
        
        res.json({ success: true, message: 'Updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete owner
exports.deleteOwner = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM owners WHERE owner_id = ?', [id]);
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
