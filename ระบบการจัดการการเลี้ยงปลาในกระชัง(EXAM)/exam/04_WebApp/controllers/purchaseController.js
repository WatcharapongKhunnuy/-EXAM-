const db = require('../config/database');

exports.getAllPurchases = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT ap.*, p.pond_name, v.vendor_name, s.species_name 
            FROM fish_purchase ap 
            JOIN ponds p ON ap.pond_id = p.pond_id 
            JOIN vendors v ON ap.vendor_id = v.vendor_id 
            JOIN fish_species s ON ap.species_id = s.species_id 
            ORDER BY ap.purchase_date DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createPurchase = async (req, res) => {
    try {
        const { pond_id, vendor_id, species_id, gender, age_weeks, color, size, quantity, price_per_unit, purchase_date } = req.body;
        
        // Calling Stored Procedure
        // sp_add_purchase(p_pond_id, p_vendor_id, p_species_id, p_gender, p_age, p_color, p_size, p_quantity, p_price_per_unit, p_purchase_date)
        await db.query(
            'CALL sp_add_purchase(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [pond_id, vendor_id, species_id, gender, age_weeks, color, size, quantity, price_per_unit, purchase_date]
        );
        
        res.status(201).json({ success: true, message: 'Purchase recorded and inventory updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deletePurchase = async (req, res) => {
    try {
        const { id } = req.params;
        // In a real system, we'd also need to revert inventory, but let's keep it simple as requested
        await db.query('DELETE FROM fish_purchase WHERE purchase_id = ?', [id]);
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
