const db = require('../config/database');

exports.getAllPonds = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT p.*, o.owner_name
            FROM ponds p
            JOIN owners o ON p.owner_id = o.owner_id
            ORDER BY p.pond_name
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createPond = async (req, res) => {
    try {
        const { owner_id, pond_name, location, area, capacity, status } = req.body;

        if (!owner_id || !pond_name || !location) {
            return res.status(400).json({
                success: false,
                message: 'owner_id, pond_name, location are required'
            });
        }

        const [result] = await db.query(
            'INSERT INTO ponds (owner_id, pond_name, location, area, capacity, status) VALUES (?, ?, ?, ?, ?, ?)',
            [owner_id, pond_name, location, area || null, capacity || null, status || 'active']
        );

        res.status(201).json({ success: true, pond_id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.updatePond = async (req, res) => {
    try {
        const { id } = req.params;
        const { owner_id, pond_name, location, area, capacity, status } = req.body;

        await db.query(
            'UPDATE ponds SET owner_id = ?, pond_name = ?, location = ?, area = ?, capacity = ?, status = ? WHERE pond_id = ?',
            [owner_id, pond_name, location, area || null, capacity || null, status || 'active', id]
        );

        res.json({ success: true, message: 'Updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deletePond = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM ponds WHERE pond_id = ?', [id]);
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getPondById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT p.*, o.owner_name, o.phone_number, o.address as owner_address
            FROM ponds p
            JOIN owners o ON p.owner_id = o.owner_id
            WHERE p.pond_id = ?
        `, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Pond not found' });
        }
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getInventory = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT pi.*, s.species_name
            FROM pond_inventory pi
            JOIN fish_species s ON pi.species_id = s.species_id
            WHERE pi.pond_id = ?
        `, [id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
