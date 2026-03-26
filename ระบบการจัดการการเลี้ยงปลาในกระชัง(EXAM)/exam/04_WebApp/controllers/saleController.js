const db = require('../config/database');

exports.getAllSales = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT sa.*, p.pond_name, v.vendor_name, s.species_name 
            FROM fish_sale sa 
            JOIN ponds p ON sa.pond_id = p.pond_id 
            JOIN vendors v ON sa.vendor_id = v.vendor_id 
            JOIN fish_species s ON sa.species_id = s.species_id 
            ORDER BY sa.sale_date DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createSale = async (req, res) => {
    try {
        const { pond_id, vendor_id, species_id, sale_date, quantity_sold, price_per_unit, size_sold, weight_total } = req.body;
        
        // Calling Stored Procedure with 8 parameters
        await db.query(
            'CALL sp_add_sale(?, ?, ?, ?, ?, ?, ?, ?)',
            [pond_id, vendor_id, species_id, size_sold || null, sale_date, quantity_sold, weight_total || null, price_per_unit]
        );
        
        res.status(201).json({ success: true, message: 'Sale recorded and inventory updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteSale = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM fish_sale WHERE sale_id = ?', [id]);
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
