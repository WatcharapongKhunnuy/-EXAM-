const db = require('../config/database');

async function hasColumn(tableName, columnName) {
    const [rows] = await db.query(
        `SELECT 1
         FROM information_schema.columns
         WHERE table_schema = DATABASE()
           AND table_name = ?
           AND column_name = ?
         LIMIT 1`,
        [tableName, columnName]
    );
    return rows.length > 0;
}

async function hasTable(tableName) {
    const [rows] = await db.query(
        `SELECT 1
         FROM information_schema.tables
         WHERE table_schema = DATABASE()
           AND table_name = ?
         LIMIT 1`,
        [tableName]
    );
    return rows.length > 0;
}

exports.getAllSpecies = async (req, res) => {
    try {
        const categoryTableExists = await hasTable('fish_categories');
        const categoryColumnExists = await hasColumn('fish_species', 'category_id');

        if (categoryTableExists && categoryColumnExists) {
            const [rows] = await db.query(`
                SELECT s.*, c.category_name
                FROM fish_species s
                LEFT JOIN fish_categories c ON s.category_id = c.category_id
                ORDER BY s.species_name
            `);
            return res.json({ success: true, data: rows });
        }

        const [rows] = await db.query(`
            SELECT s.*
            FROM fish_species s
            ORDER BY s.species_name
        `);
        return res.json({ success: true, data: rows });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

exports.getAllCategories = async (req, res) => {
    try {
        const categoryTableExists = await hasTable('fish_categories');
        if (!categoryTableExists) {
            return res.json({ success: true, data: [] });
        }

        const [rows] = await db.query('SELECT * FROM fish_categories ORDER BY category_name');
        return res.json({ success: true, data: rows });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

exports.createSpecies = async (req, res) => {
    try {
        const {
            species_name,
            description,
            category_id,
            min_temp,
            max_temp,
            min_ph,
            max_ph,
            min_hardness,
            max_hardness,
            ideal_salinity
        } = req.body;

        if (!species_name) {
            return res.status(400).json({ success: false, message: 'species_name is required' });
        }

        const categoryColumnExists = await hasColumn('fish_species', 'category_id');
        const minTempExists = await hasColumn('fish_species', 'min_temp');
        const maxTempExists = await hasColumn('fish_species', 'max_temp');
        const minPhExists = await hasColumn('fish_species', 'min_ph');
        const maxPhExists = await hasColumn('fish_species', 'max_ph');
        const minHardnessExists = await hasColumn('fish_species', 'min_hardness');
        const maxHardnessExists = await hasColumn('fish_species', 'max_hardness');
        const salinityExists = await hasColumn('fish_species', 'ideal_salinity');

        const columns = ['species_name', 'description'];
        const values = [species_name, description || null];

        if (categoryColumnExists) {
            columns.push('category_id');
            values.push(category_id || null);
        }
        if (minTempExists) {
            columns.push('min_temp');
            values.push(min_temp ?? null);
        }
        if (maxTempExists) {
            columns.push('max_temp');
            values.push(max_temp ?? null);
        }
        if (minPhExists) {
            columns.push('min_ph');
            values.push(min_ph ?? null);
        }
        if (maxPhExists) {
            columns.push('max_ph');
            values.push(max_ph ?? null);
        }
        if (minHardnessExists) {
            columns.push('min_hardness');
            values.push(min_hardness ?? null);
        }
        if (maxHardnessExists) {
            columns.push('max_hardness');
            values.push(max_hardness ?? null);
        }
        if (salinityExists) {
            columns.push('ideal_salinity');
            values.push(ideal_salinity ?? null);
        }

        const placeholders = columns.map(() => '?').join(', ');
        const sql = `INSERT INTO fish_species (${columns.join(', ')}) VALUES (${placeholders})`;
        const [result] = await db.query(sql, values);

        return res.status(201).json({ success: true, species_id: result.insertId });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

exports.updateSpecies = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            species_name,
            description,
            category_id,
            min_temp,
            max_temp,
            min_ph,
            max_ph,
            min_hardness,
            max_hardness,
            ideal_salinity
        } = req.body;

        if (!species_name) {
            return res.status(400).json({ success: false, message: 'species_name is required' });
        }

        const categoryColumnExists = await hasColumn('fish_species', 'category_id');
        const minTempExists = await hasColumn('fish_species', 'min_temp');
        const maxTempExists = await hasColumn('fish_species', 'max_temp');
        const minPhExists = await hasColumn('fish_species', 'min_ph');
        const maxPhExists = await hasColumn('fish_species', 'max_ph');
        const minHardnessExists = await hasColumn('fish_species', 'min_hardness');
        const maxHardnessExists = await hasColumn('fish_species', 'max_hardness');
        const salinityExists = await hasColumn('fish_species', 'ideal_salinity');

        const setClauses = ['species_name = ?', 'description = ?'];
        const params = [species_name, description || null];

        if (categoryColumnExists) {
            setClauses.push('category_id = ?');
            params.push(category_id || null);
        }
        if (minTempExists) {
            setClauses.push('min_temp = ?');
            params.push(min_temp ?? null);
        }
        if (maxTempExists) {
            setClauses.push('max_temp = ?');
            params.push(max_temp ?? null);
        }
        if (minPhExists) {
            setClauses.push('min_ph = ?');
            params.push(min_ph ?? null);
        }
        if (maxPhExists) {
            setClauses.push('max_ph = ?');
            params.push(max_ph ?? null);
        }
        if (minHardnessExists) {
            setClauses.push('min_hardness = ?');
            params.push(min_hardness ?? null);
        }
        if (maxHardnessExists) {
            setClauses.push('max_hardness = ?');
            params.push(max_hardness ?? null);
        }
        if (salinityExists) {
            setClauses.push('ideal_salinity = ?');
            params.push(ideal_salinity ?? null);
        }

        params.push(id);

        const sql = `UPDATE fish_species SET ${setClauses.join(', ')} WHERE species_id = ?`;
        await db.query(sql, params);

        return res.json({ success: true, message: 'Updated successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteSpecies = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM fish_species WHERE species_id = ?', [id]);
        return res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};