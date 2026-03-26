-- ================================================================================
-- 99_FIX_COMMENTS_AND_FILL_NULLS.sql
-- Purpose:
-- 1) Re-apply table/column comments with UTF-8 text to fix garbled comments in phpMyAdmin
-- 2) Fill NULL values with safe sample defaults for main tables
-- ================================================================================

USE fish_farm_management_db;

SET NAMES utf8mb4;
SET character_set_client = utf8mb4;
SET character_set_connection = utf8mb4;
SET character_set_results = utf8mb4;

-- ------------------------------------------------------------------------------
-- A) FIX TABLE COMMENTS (base tables)
-- ------------------------------------------------------------------------------
ALTER TABLE users COMMENT='User accounts and roles';
ALTER TABLE owners COMMENT='Cage owners';
ALTER TABLE vendors COMMENT='Vendors and buyers';
ALTER TABLE fish_categories COMMENT='Fish category master';
ALTER TABLE fish_species COMMENT='Fish species master and ideal water range';
ALTER TABLE ponds COMMENT='Fish cages/ponds';
ALTER TABLE fish_purchase COMMENT='Fish purchase transactions';
ALTER TABLE daily_feeding COMMENT='Daily feeding logs';
ALTER TABLE fish_sale COMMENT='Fish sale transactions';
ALTER TABLE pond_inventory COMMENT='Current inventory by pond and species';
ALTER TABLE water_quality_logs COMMENT='Daily water quality logs by pond';

-- ------------------------------------------------------------------------------
-- B) FIX COLUMN COMMENTS (MODIFY with same data type)
-- ------------------------------------------------------------------------------

-- users
ALTER TABLE users
    MODIFY user_id INT AUTO_INCREMENT COMMENT 'User ID',
    MODIFY username VARCHAR(50) NOT NULL COMMENT 'Login username',
    MODIFY password VARCHAR(255) NOT NULL COMMENT 'Password hash/plaintext (demo)',
    MODIFY full_name VARCHAR(100) NOT NULL COMMENT 'Full name',
    MODIFY role ENUM('admin', 'owner', 'trader') DEFAULT 'owner' COMMENT 'System role',
    MODIFY created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp';

-- owners
ALTER TABLE owners
    MODIFY owner_id INT AUTO_INCREMENT COMMENT 'Owner ID',
    MODIFY owner_name VARCHAR(100) NOT NULL COMMENT 'Owner name',
    MODIFY phone_number VARCHAR(20) COMMENT 'Phone number',
    MODIFY address TEXT COMMENT 'Address',
    MODIFY created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp';

-- vendors
ALTER TABLE vendors
    MODIFY vendor_id INT AUTO_INCREMENT COMMENT 'Vendor ID',
    MODIFY vendor_name VARCHAR(100) NOT NULL COMMENT 'Vendor name',
    MODIFY phone_number VARCHAR(20) COMMENT 'Phone number',
    MODIFY address TEXT COMMENT 'Address',
    MODIFY created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp';

-- fish_categories
ALTER TABLE fish_categories
    MODIFY category_id INT AUTO_INCREMENT COMMENT 'Category ID',
    MODIFY category_name VARCHAR(100) NOT NULL COMMENT 'Category name',
    MODIFY description TEXT COMMENT 'Category description';

-- fish_species
ALTER TABLE fish_species
    MODIFY species_id INT AUTO_INCREMENT COMMENT 'Species ID',
    MODIFY category_id INT COMMENT 'Fish category ID (FK)',
    MODIFY species_name VARCHAR(100) NOT NULL COMMENT 'Species name',
    MODIFY description TEXT COMMENT 'Species description',
    MODIFY min_temp DECIMAL(5,2) COMMENT 'Min ideal temperature (C)',
    MODIFY max_temp DECIMAL(5,2) COMMENT 'Max ideal temperature (C)',
    MODIFY min_ph DECIMAL(4,2) COMMENT 'Min ideal pH',
    MODIFY max_ph DECIMAL(4,2) COMMENT 'Max ideal pH',
    MODIFY min_hardness DECIMAL(10,2) COMMENT 'Min ideal hardness (mg/L)',
    MODIFY max_hardness DECIMAL(10,2) COMMENT 'Max ideal hardness (mg/L)',
    MODIFY ideal_salinity DECIMAL(5,2) COMMENT 'Ideal salinity (ppt)';

-- ponds
ALTER TABLE ponds
    MODIFY pond_id INT AUTO_INCREMENT COMMENT 'Pond ID',
    MODIFY owner_id INT NOT NULL COMMENT 'Owner ID (FK)',
    MODIFY pond_name VARCHAR(100) NOT NULL COMMENT 'Pond name',
    MODIFY location VARCHAR(255) NOT NULL COMMENT 'Pond location',
    MODIFY status ENUM('active', 'inactive') DEFAULT 'active' COMMENT 'Pond status',
    MODIFY created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp';

-- fish_purchase
ALTER TABLE fish_purchase
    MODIFY purchase_id INT AUTO_INCREMENT COMMENT 'Purchase ID',
    MODIFY pond_id INT NOT NULL COMMENT 'Pond ID (FK)',
    MODIFY vendor_id INT NOT NULL COMMENT 'Vendor ID (FK)',
    MODIFY species_id INT NOT NULL COMMENT 'Species ID (FK)',
    MODIFY quantity INT NOT NULL COMMENT 'Purchased quantity',
    MODIFY price_per_unit DECIMAL(12,2) NOT NULL COMMENT 'Price per unit',
    MODIFY total_cost DECIMAL(12,2) GENERATED ALWAYS AS (quantity * price_per_unit) STORED COMMENT 'Total cost',
    MODIFY purchase_date DATE NOT NULL COMMENT 'Purchase date',
    MODIFY created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp';

-- daily_feeding
ALTER TABLE daily_feeding
    MODIFY feeding_id INT AUTO_INCREMENT COMMENT 'Feeding ID',
    MODIFY pond_id INT NOT NULL COMMENT 'Pond ID (FK)',
    MODIFY feeding_date DATE NOT NULL COMMENT 'Feeding date',
    MODIFY feed_quantity DECIMAL(10,2) NOT NULL COMMENT 'Feed quantity (kg)',
    MODIFY feed_cost DECIMAL(12,2) NOT NULL COMMENT 'Feed cost',
    MODIFY created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp';

-- fish_sale
ALTER TABLE fish_sale
    MODIFY sale_id INT AUTO_INCREMENT COMMENT 'Sale ID',
    MODIFY pond_id INT NOT NULL COMMENT 'Pond ID (FK)',
    MODIFY vendor_id INT NOT NULL COMMENT 'Vendor ID (FK)',
    MODIFY species_id INT NOT NULL COMMENT 'Species ID (FK)',
    MODIFY sale_date DATE NOT NULL COMMENT 'Sale date',
    MODIFY quantity_sold INT NOT NULL COMMENT 'Sold quantity',
    MODIFY price_per_unit DECIMAL(12,2) NOT NULL COMMENT 'Price per unit',
    MODIFY total_revenue DECIMAL(12,2) GENERATED ALWAYS AS (quantity_sold * price_per_unit) STORED COMMENT 'Total revenue',
    MODIFY created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp';

-- pond_inventory
ALTER TABLE pond_inventory
    MODIFY inventory_id INT AUTO_INCREMENT COMMENT 'Inventory ID',
    MODIFY pond_id INT NOT NULL COMMENT 'Pond ID (FK)',
    MODIFY species_id INT NOT NULL COMMENT 'Species ID (FK)',
    MODIFY current_quantity INT DEFAULT 0 COMMENT 'Current quantity',
    MODIFY last_updated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last updated timestamp';

-- water_quality_logs
ALTER TABLE water_quality_logs
    MODIFY log_id INT AUTO_INCREMENT COMMENT 'Log ID',
    MODIFY pond_id INT NOT NULL COMMENT 'Pond ID (FK)',
    MODIFY record_date DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Record timestamp',
    MODIFY temperature DECIMAL(5,2) COMMENT 'Water temperature (C)',
    MODIFY ph_level DECIMAL(4,2) COMMENT 'pH level',
    MODIFY hardness DECIMAL(10,2) COMMENT 'Water hardness (mg/L)',
    MODIFY salinity DECIMAL(5,2) COMMENT 'Salinity (ppt)',
    MODIFY recorded_by VARCHAR(100) COMMENT 'Recorded by',
    MODIFY notes TEXT COMMENT 'Notes';

-- ------------------------------------------------------------------------------
-- C) FILL NULL VALUES WITH SAMPLE DATA
-- ------------------------------------------------------------------------------

-- users
UPDATE users
SET
    full_name = COALESCE(NULLIF(full_name, ''), 'Unknown User'),
    role = COALESCE(role, 'owner');

-- owners
UPDATE owners
SET
    phone_number = COALESCE(NULLIF(phone_number, ''), '0800000000'),
    address = COALESCE(NULLIF(address, ''), 'N/A');

-- vendors
UPDATE vendors
SET
    phone_number = COALESCE(NULLIF(phone_number, ''), '0800000000'),
    address = COALESCE(NULLIF(address, ''), 'N/A');

-- fish_categories
UPDATE fish_categories
SET
    description = COALESCE(NULLIF(description, ''), CONCAT('Category: ', category_name));

-- fish_species: assign category if missing and fill ideal ranges
UPDATE fish_species fs
LEFT JOIN fish_categories fc ON fc.category_name = 'ปลาน้ำจืด'
SET
    fs.category_id = COALESCE(fs.category_id, fc.category_id),
    fs.description = COALESCE(NULLIF(fs.description, ''), CONCAT('ข้อมูลตัวอย่าง: ', fs.species_name)),
    fs.min_temp = COALESCE(fs.min_temp, 24.00),
    fs.max_temp = COALESCE(fs.max_temp, 30.00),
    fs.min_ph = COALESCE(fs.min_ph, 6.50),
    fs.max_ph = COALESCE(fs.max_ph, 8.50),
    fs.min_hardness = COALESCE(fs.min_hardness, 80.00),
    fs.max_hardness = COALESCE(fs.max_hardness, 250.00),
    fs.ideal_salinity = COALESCE(fs.ideal_salinity, 0.00);

-- ponds
UPDATE ponds
SET
    status = COALESCE(status, 'active'),
    location = COALESCE(NULLIF(location, ''), 'Unknown location');

-- pond_inventory
UPDATE pond_inventory
SET
    current_quantity = COALESCE(current_quantity, 0);

-- water_quality_logs
UPDATE water_quality_logs
SET
    record_date = COALESCE(record_date, NOW()),
    temperature = COALESCE(temperature, 28.00),
    ph_level = COALESCE(ph_level, 7.20),
    hardness = COALESCE(hardness, 120.00),
    salinity = COALESCE(salinity, 0.00),
    recorded_by = COALESCE(NULLIF(recorded_by, ''), 'system'),
    notes = COALESCE(NULLIF(notes, ''), 'Auto-filled sample value');

-- ------------------------------------------------------------------------------
-- D) OPTIONAL SAMPLE ROWS IF TABLE EMPTY (safe inserts)
-- ------------------------------------------------------------------------------
INSERT INTO fish_categories (category_name, description)
SELECT 'ปลาน้ำจืด', 'Freshwater fish category'
WHERE NOT EXISTS (SELECT 1 FROM fish_categories WHERE category_name = 'ปลาน้ำจืด');

INSERT INTO fish_categories (category_name, description)
SELECT 'ปลาทะเล', 'Marine fish category'
WHERE NOT EXISTS (SELECT 1 FROM fish_categories WHERE category_name = 'ปลาทะเล');

INSERT INTO water_quality_logs (pond_id, record_date, temperature, ph_level, hardness, salinity, recorded_by, notes)
SELECT p.pond_id, NOW(), 28.00, 7.20, 120.00, 0.00, 'system', 'Auto sample log'
FROM ponds p
WHERE NOT EXISTS (SELECT 1 FROM water_quality_logs w WHERE w.pond_id = p.pond_id)
LIMIT 5;

-- ------------------------------------------------------------------------------
-- E) QUICK CHECK QUERIES
-- ------------------------------------------------------------------------------
-- SHOW TABLE STATUS LIKE 'fish%';
-- SELECT table_name, table_comment FROM information_schema.tables
-- WHERE table_schema = DATABASE()
-- ORDER BY table_name;
-- SELECT COUNT(*) AS null_recorded_by FROM water_quality_logs WHERE recorded_by IS NULL;
