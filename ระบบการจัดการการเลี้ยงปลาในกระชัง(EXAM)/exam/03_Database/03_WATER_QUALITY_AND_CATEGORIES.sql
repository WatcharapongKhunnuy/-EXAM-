-- ================================================================================
-- ระบบจัดการการเลี้ยงปลาในกระชัง (Water Quality & Fish Categorization)
-- ================================================================================

USE fish_farm_management_db;

-- -----------------------------------------------------
-- 1. ตารางหมวดหมู่/เขตประเภทปลา (Fish Categories)
-- -----------------------------------------------------
CREATE TABLE fish_categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสหมวดหมู่',
    category_name VARCHAR(100) NOT NULL UNIQUE COMMENT 'ชื่อประเภท (เช่น ปลาน้ำจืด, ปลาทะเล, ปลาน้ำเย็น)',
    description TEXT COMMENT 'รายละเอียดเพิ่มเติมเกี่ยวกับเขต/ประเภท'
) ENGINE=InnoDB COMMENT='ตารางเก็บประเภทหรือเขตของปลา';

-- -----------------------------------------------------
-- 2. ปรับปรุงตาราง fish_species (เพิ่มหมวดหมู่และเกณฑ์สภาพน้ำที่ชอบ)
-- -----------------------------------------------------
ALTER TABLE fish_species ADD COLUMN category_id INT AFTER species_id;
ALTER TABLE fish_species ADD COLUMN min_temp DECIMAL(5,2) COMMENT 'อุณหภูมิต่ำสุดที่เหมาะสม (°C)' AFTER description;
ALTER TABLE fish_species ADD COLUMN max_temp DECIMAL(5,2) COMMENT 'อุณหภูมิสูงสุดที่เหมาะสม (°C)' AFTER min_temp;
ALTER TABLE fish_species ADD COLUMN min_ph DECIMAL(4,2) COMMENT 'ค่า pH ต่ำสุดที่เหมาะสม' AFTER max_temp;
ALTER TABLE fish_species ADD COLUMN max_ph DECIMAL(4,2) COMMENT 'ค่า pH สูงสุดที่เหมาะสม' AFTER min_ph;
ALTER TABLE fish_species ADD COLUMN min_hardness DECIMAL(10,2) COMMENT 'ค่าความกระด้างต่ำสุดที่เหมาะสม (mg/L)' AFTER max_ph;
ALTER TABLE fish_species ADD COLUMN max_hardness DECIMAL(10,2) COMMENT 'ค่าความกระด้างสูงสุดที่เหมาะสม (mg/L)' AFTER min_hardness;
ALTER TABLE fish_species ADD COLUMN ideal_salinity DECIMAL(5,2) COMMENT 'ค่าความเค็มที่เหมาะสม (ppt)' AFTER max_ph;

ALTER TABLE fish_species ADD CONSTRAINT fk_species_category 
    FOREIGN KEY (category_id) REFERENCES fish_categories(category_id) ON DELETE SET NULL;

ALTER TABLE fish_species
    ADD CONSTRAINT chk_species_temp_range CHECK (min_temp IS NULL OR max_temp IS NULL OR min_temp <= max_temp),
    ADD CONSTRAINT chk_species_ph_range CHECK (min_ph IS NULL OR max_ph IS NULL OR min_ph <= max_ph),
    ADD CONSTRAINT chk_species_hardness_range CHECK (min_hardness IS NULL OR max_hardness IS NULL OR min_hardness <= max_hardness);

-- -----------------------------------------------------
-- 3. ตารางบันทึกคุณภาพน้ำ (Water Quality Logs)
-- -----------------------------------------------------
CREATE TABLE water_quality_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสบันทึก',
    pond_id INT NOT NULL COMMENT 'รหัสกระชัง (FK)',
    record_date DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'วันที่และเวลาที่บันทึก',
    temperature DECIMAL(5,2) COMMENT 'อุณหภูมิน้ำ (°C)',
    ph_level DECIMAL(4,2) COMMENT 'ค่า pH',
    hardness DECIMAL(10,2) COMMENT 'ความกระด้างของน้ำ (mg/L)',
    salinity DECIMAL(5,2) COMMENT 'ความเค็ม (ppt)',
    recorded_by VARCHAR(100) COMMENT 'ชื่อผู้บันทึก',
    notes TEXT COMMENT 'หมายเหตุ/ข้อสังเกตสภาพน้ำ',
    CONSTRAINT fk_water_pond FOREIGN KEY (pond_id) REFERENCES ponds(pond_id) ON DELETE CASCADE,
    CONSTRAINT chk_wq_temperature CHECK (temperature IS NULL OR temperature BETWEEN -5.00 AND 50.00),
    CONSTRAINT chk_wq_ph CHECK (ph_level IS NULL OR ph_level BETWEEN 0.00 AND 14.00),
    CONSTRAINT chk_wq_hardness CHECK (hardness IS NULL OR hardness >= 0.00),
    CONSTRAINT chk_wq_salinity CHECK (salinity IS NULL OR salinity >= 0.00)
) ENGINE=InnoDB COMMENT='ตารางบันทึกค่าคุณภาพน้ำรายวันในแต่ละกระชัง';

CREATE INDEX idx_wql_pond_record_date ON water_quality_logs (pond_id, record_date);

-- -----------------------------------------------------
-- 4. ข้อมูลตัวอย่าง (Sample Data)
-- -----------------------------------------------------
INSERT INTO fish_categories (category_name, description) VALUES 
('ปลาน้ำจืด', 'อาศัยในแหล่งน้ำจืดทั่วไป (ความเค็ม < 0.5 ppt)'),
('ปลาทะเล', 'อาศัยในน้ำเค็ม (ความเค็มประมาณ 30-35 ppt)'),
('ปลาน้ำกร่อย', 'อาศัยในบริเวณปากแม่น้ำ (ความเค็ม 0.5 - 30 ppt)'),
('ปลาน้ำเย็น', 'ปลาที่ต้องการอุณหภูมิค่อนข้างต่ำ (ต่ำกว่า 20°C)'),
('ปลาน้ำจืดเขตร้อน', 'ปลาในภูมิภาคเขตร้อน เช่น เอเชียตะวันออกเฉียงใต้');

-- อัปเดตข้อมูลปลาเดิม
UPDATE fish_species SET category_id = 5, min_temp = 25.00, max_temp = 32.00, min_ph = 6.5, max_ph = 8.5, min_hardness = 80.00, max_hardness = 250.00, ideal_salinity = 0.00 WHERE species_name = 'ปลาทับ';
UPDATE fish_species SET category_id = 1, min_temp = 20.00, max_temp = 30.00, min_ph = 6.0, max_ph = 8.0, min_hardness = 60.00, max_hardness = 220.00, ideal_salinity = 0.00 WHERE species_name = 'ปลาดุก';
UPDATE fish_species SET category_id = 5, min_temp = 24.00, max_temp = 30.00, min_ph = 7.0, max_ph = 8.5, min_hardness = 75.00, max_hardness = 240.00, ideal_salinity = 0.00 WHERE species_name = 'ปลานิล';

-- บันทึกสภาพน้ำตัวอย่าง
INSERT INTO water_quality_logs (pond_id, temperature, ph_level, hardness, salinity, recorded_by) VALUES 
(1, 28.5, 7.2, 120.0, 0.0, 'สมชัย'),
(2, 27.0, 6.8, 115.0, 0.0, 'สมชัย'),
(3, 29.0, 7.5, 130.0, 0.0, 'มานี');
