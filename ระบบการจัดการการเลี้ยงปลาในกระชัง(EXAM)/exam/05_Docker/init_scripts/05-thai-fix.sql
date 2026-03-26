-- ================================================================================
-- ระบบจัดการการเลี้ยงปลาในกระชัง (Full & Thai Comments)
-- Fixed character encoding and updated schema with ALL required columns/tables
-- ================================================================================

SET NAMES utf8mb4;
SET character_set_client = utf8mb4;
SET character_set_connection = utf8mb4;
SET character_set_results = utf8mb4;

DROP DATABASE IF EXISTS fish_farm_management_db;
CREATE DATABASE fish_farm_management_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE fish_farm_management_db;

-- -----------------------------------------------------
-- TABLE 0: FISH_CATEGORIES (หมวดหมู่ปลา)
-- -----------------------------------------------------
CREATE TABLE fish_categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสหมวดหมู่',
    category_name VARCHAR(100) NOT NULL UNIQUE COMMENT 'ชื่อประเภท (เช่น ปลาน้ำจืด, ปลาทะเล)',
    description TEXT COMMENT 'รายละเอียดเพิ่มเติม'
) ENGINE=InnoDB COMMENT='ตารางเก็บประเภทหรือเขตของปลา';

-- -----------------------------------------------------
-- TABLE 1: USERS (ผู้ใช้งานระบบ)
-- -----------------------------------------------------
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสผู้ใช้งาน',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT 'ชื่อผู้ใช้งาน (สำหรับ Login)',
    password VARCHAR(255) NOT NULL COMMENT 'รหัสผ่าน',
    full_name VARCHAR(100) NOT NULL COMMENT 'ชื่อ-นามสกุล จริง',
    role ENUM('admin', 'owner', 'vendor', 'trader') DEFAULT 'trader' COMMENT 'บทบาท (admin=ผู้ดูแล, owner=เจ้าของ, vendor=พ่อค้า, trader=ลูกค้า)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'วันที่ลงทะเบียน'
) ENGINE=InnoDB COMMENT='ตารางเก็บข้อมูลผู้ใช้งานและบทบาทในระบบ';

-- -----------------------------------------------------
-- TABLE 2: OWNERS (เจ้าของกระชัง)
-- -----------------------------------------------------
CREATE TABLE owners (
    owner_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสเจ้าของ',
    owner_name VARCHAR(100) NOT NULL COMMENT 'ชื่อเจ้าของกระชัง',
    phone_number VARCHAR(20) COMMENT 'เบอร์โทรศัพท์ติดต่อ',
    address TEXT COMMENT 'ที่อยู่ติดต่อ',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'วันที่เพิ่มข้อมูล'
) ENGINE=InnoDB COMMENT='ตารางเก็บข้อมูลเจ้าของกระชังปลา';

-- -----------------------------------------------------
-- TABLE 3: VENDORS (พ่อค้า/ผู้รวบรวม)
-- -----------------------------------------------------
CREATE TABLE vendors (
    vendor_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสพ่อค้า',
    vendor_name VARCHAR(100) NOT NULL COMMENT 'ชื่อพ่อค้า/บริษัท',
    phone_number VARCHAR(20) COMMENT 'เบอร์โทรศัพท์ติดต่อ',
    address TEXT COMMENT 'ที่อยู่/ที่ตั้งธุรกิจ',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'วันที่เพิ่มข้อมูล'
) ENGINE=InnoDB COMMENT='ตารางเก็บข้อมูลพ่อค้าที่ใช้ในการซื้อขายปลา';

-- -----------------------------------------------------
-- TABLE 4: FISH_SPECIES (ชนิดปลา)
-- -----------------------------------------------------
CREATE TABLE fish_species (
    species_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสชนิดปลา',
    category_id INT COMMENT 'รหัสหมวดหมู่ (FK)',
    species_name VARCHAR(100) NOT NULL UNIQUE COMMENT 'ชื่อชนิดปลา (เช่น ปลาทับ, ปลาดุก)',
    description TEXT COMMENT 'รายละเอียด/ลักษณะเด่น',
    min_temp DECIMAL(5,2) COMMENT 'อุณหภูมิต่ำสุดที่เหมาะสม',
    max_temp DECIMAL(5,2) COMMENT 'อุณหภูมิสูงสุดที่เหมาะสม',
    min_ph DECIMAL(4,2) COMMENT 'ค่า pH ต่ำสุดที่เหมาะสม',
    max_ph DECIMAL(4,2) COMMENT 'ค่า pH สูงสุดที่เหมาะสม',
    min_hardness DECIMAL(10,2) COMMENT 'ค่าความกระด้างต่ำสุด',
    max_hardness DECIMAL(10,2) COMMENT 'ค่าความกระด้างสูงสุด',
    ideal_salinity DECIMAL(5,2) COMMENT 'ค่าความเค็มที่เหมาะสม',
    CONSTRAINT fk_species_category FOREIGN KEY (category_id) REFERENCES fish_categories(category_id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='ตารางข้อมูลมาสเตอร์ของชนิดปลาที่เลี้ยง';

-- -----------------------------------------------------
-- TABLE 5: PONDS (กระชังเลี้ยงปลา)
-- -----------------------------------------------------
CREATE TABLE ponds (
    pond_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสกระชัง',
    owner_id INT NOT NULL COMMENT 'รหัสเจ้าของ (FK)',
    pond_name VARCHAR(100) NOT NULL COMMENT 'ชื่อหรือหมายเลขกระชัง',
    location VARCHAR(255) NOT NULL COMMENT 'สถานที่ตั้ง/พิกัดกระชัง',
    area DECIMAL(10,2) COMMENT 'พื้นที่กระชัง (ตร.ม.)',
    capacity INT COMMENT 'ความจุปลาสูงสุด (ตัว)',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT 'สถานะการใช้งาน (ใช้งานอยู่/ว่าง)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'วันที่เพิ่มกระชัง',
    CONSTRAINT fk_ponds_owner FOREIGN KEY (owner_id) 
        REFERENCES owners(owner_id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='ตารางเก็บข้อมูลกระชังปลาและสถานที่ตั้ง';

-- -----------------------------------------------------
-- TABLE 6: FISH_PURCHASE (การซื้อปลาเข้า)
-- -----------------------------------------------------
CREATE TABLE fish_purchase (
    purchase_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสการซื้อ',
    pond_id INT NOT NULL COMMENT 'รหัสกระชังที่นำเข้า (FK)',
    vendor_id INT NOT NULL COMMENT 'รหัสพ่อค้าที่ซื้อมา (FK)',
    species_id INT NOT NULL COMMENT 'รหัสชนิดปลา (FK)',
    gender ENUM('ผู้', 'เมีย', 'คละ') DEFAULT 'คละ' COMMENT 'เพศปลา',
    age_weeks INT COMMENT 'อายุ (สัปดาห์)',
    color VARCHAR(50) COMMENT 'สีปลา',
    size VARCHAR(50) COMMENT 'ขนาดปลา',
    quantity INT NOT NULL COMMENT 'จำนวนปลาที่ซื้อ (ตัว)',
    price_per_unit DECIMAL(12,2) NOT NULL COMMENT 'ราคาซื้อต่อตัว',
    total_cost DECIMAL(12,2) GENERATED ALWAYS AS (quantity * price_per_unit) STORED COMMENT 'ราคารวมทั้งหมด',
    purchase_date DATE NOT NULL COMMENT 'วันที่ซื้อเข้า',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'วันที่บันทึกรายการ',
    CONSTRAINT fk_purchase_pond FOREIGN KEY (pond_id) REFERENCES ponds(pond_id),
    CONSTRAINT fk_purchase_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id),
    CONSTRAINT fk_purchase_species FOREIGN KEY (species_id) REFERENCES fish_species(species_id)
) ENGINE=InnoDB COMMENT='ตารางบันทึกข้อมูลการซื้อปลาเข้ากระชัง';

-- -----------------------------------------------------
-- TABLE 7: DAILY_FEEDING (การให้อาหารรายวัน)
-- -----------------------------------------------------
CREATE TABLE daily_feeding (
    feeding_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสการให้อาหาร',
    pond_id INT NOT NULL COMMENT 'รหัสกระชัง (FK)',
    feeding_date DATE NOT NULL COMMENT 'วันที่ให้อาหาร',
    feed_stage VARCHAR(100) COMMENT 'ช่วงการให้อาหาร (เช่น อนุบาล, รุ่น, ขุน)',
    feed_quantity DECIMAL(10,2) NOT NULL COMMENT 'ปริมาณอาหารที่ให้ (กก.)',
    feed_cost DECIMAL(12,2) NOT NULL COMMENT 'ต้นทุนค่าอาหารในครั้งนี้',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'วันที่บันทึกรายการ',
    CONSTRAINT fk_feeding_pond FOREIGN KEY (pond_id) REFERENCES ponds(pond_id)
) ENGINE=InnoDB COMMENT='ตารางบันทึกการให้อาหารและต้นทุนอาหารรายวัน';

-- -----------------------------------------------------
-- TABLE 8: FISH_SALE (การขายปลาออก)
-- -----------------------------------------------------
CREATE TABLE fish_sale (
    sale_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสการขาย',
    pond_id INT NOT NULL COMMENT 'รหัสกระชังที่ขาย (FK)',
    vendor_id INT NOT NULL COMMENT 'รหัสพ่อค้าที่มารับซื้อ (FK)',
    species_id INT NOT NULL COMMENT 'รหัสชนิดปลาที่ขาย (FK)',
    size_sold VARCHAR(50) COMMENT 'ขนาดปลาที่ขาย',
    sale_date DATE NOT NULL COMMENT 'วันที่ขายออก',
    quantity_sold INT NOT NULL COMMENT 'จำนวนปลาที่ขาย (ตัว)',
    weight_total DECIMAL(10,2) COMMENT 'น้ำหนักรวมที่ขาย (กก.)',
    price_per_unit DECIMAL(12,2) NOT NULL COMMENT 'ราคาขายต่อตัว',
    total_revenue DECIMAL(12,2) GENERATED ALWAYS AS (quantity_sold * price_per_unit) STORED COMMENT 'รายได้รวมทั้งหมด',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'วันที่บันทึกรายการ',
    CONSTRAINT fk_sale_pond FOREIGN KEY (pond_id) REFERENCES ponds(pond_id),
    CONSTRAINT fk_sale_vendor FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id),
    CONSTRAINT fk_sale_species FOREIGN KEY (species_id) REFERENCES fish_species(species_id)
) ENGINE=InnoDB COMMENT='ตารางบันทึกข้อมูลการขายปลาและรายได้';

-- -----------------------------------------------------
-- TABLE 9: POND_INVENTORY (สต็อกปลาปัจจุบัน)
-- -----------------------------------------------------
CREATE TABLE pond_inventory (
    inventory_id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'รหัสสต็อก',
    pond_id INT NOT NULL COMMENT 'รหัสกระชัง (FK)',
    species_id INT NOT NULL COMMENT 'รหัสชนิดปลา (FK)',
    current_quantity INT DEFAULT 0 COMMENT 'จำนวนปลาคงเหลือในกระชัง (ตัว)',
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'อัปเดตล่าสุดเมื่อ',
    UNIQUE KEY uk_pond_species (pond_id, species_id),
    CONSTRAINT fk_inventory_pond FOREIGN KEY (pond_id) REFERENCES ponds(pond_id),
    CONSTRAINT fk_inventory_species FOREIGN KEY (species_id) REFERENCES fish_species(species_id)
) ENGINE=InnoDB COMMENT='ตารางเก็บยอดปลาคงเหลือในแต่ละกระชัง';

-- -----------------------------------------------------
-- TABLE 10: WATER_QUALITY_LOGS (คุณภาพน้ำ)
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
    notes TEXT COMMENT 'หมายเหตุ',
    CONSTRAINT fk_water_pond FOREIGN KEY (pond_id) REFERENCES ponds(pond_id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='ตารางบันทึกค่าคุณภาพน้ำรายวัน';

-- ================================================================================
-- VIEWS
-- ================================================================================

CREATE OR REPLACE VIEW v_pond_profit_loss AS
SELECT 
    p.pond_id,
    p.pond_name,
    o.owner_name,
    COALESCE((SELECT SUM(total_cost) FROM fish_purchase WHERE pond_id = p.pond_id), 0) as purchase_cost,
    COALESCE((SELECT SUM(feed_cost) FROM daily_feeding WHERE pond_id = p.pond_id), 0) as feed_cost,
    (COALESCE((SELECT SUM(total_cost) FROM fish_purchase WHERE pond_id = p.pond_id), 0) + 
     COALESCE((SELECT SUM(feed_cost) FROM daily_feeding WHERE pond_id = p.pond_id), 0)) as total_cost,
    COALESCE((SELECT SUM(total_revenue) FROM fish_sale WHERE pond_id = p.pond_id), 0) as total_revenue,
    (COALESCE((SELECT SUM(total_revenue) FROM fish_sale WHERE pond_id = p.pond_id), 0) - 
     (COALESCE((SELECT SUM(total_cost) FROM fish_purchase WHERE pond_id = p.pond_id), 0) + 
      COALESCE((SELECT SUM(feed_cost) FROM daily_feeding WHERE pond_id = p.pond_id), 0))) as profit_loss
FROM ponds p
JOIN owners o ON p.owner_id = o.owner_id;

CREATE OR REPLACE VIEW v_dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM owners) as total_owners,
    (SELECT COUNT(*) FROM ponds) as total_ponds,
    (SELECT SUM(current_quantity) FROM pond_inventory) as total_fish,
    (SELECT SUM(total_revenue) FROM fish_sale) as total_revenue,
    (SELECT SUM(total_cost) FROM fish_purchase) + (SELECT SUM(feed_cost) FROM daily_feeding) as total_expenses;

-- ================================================================================
-- STORED PROCEDURES
-- ================================================================================

DELIMITER //

DROP PROCEDURE IF EXISTS sp_add_purchase;
CREATE PROCEDURE sp_add_purchase(
    IN p_pond_id INT,
    IN p_vendor_id INT,
    IN p_species_id INT,
    IN p_gender VARCHAR(10),
    IN p_age INT,
    IN p_color VARCHAR(50),
    IN p_size VARCHAR(50),
    IN p_quantity INT,
    IN p_price_per_unit DECIMAL(12,2),
    IN p_purchase_date DATE
)
BEGIN
    INSERT INTO fish_purchase (pond_id, vendor_id, species_id, gender, age_weeks, color, size, quantity, price_per_unit, purchase_date)
    VALUES (p_pond_id, p_vendor_id, p_species_id, p_gender, p_age, p_color, p_size, p_quantity, p_price_per_unit, p_purchase_date);
    
    INSERT INTO pond_inventory (pond_id, species_id, current_quantity)
    VALUES (p_pond_id, p_species_id, p_quantity)
    ON DUPLICATE KEY UPDATE current_quantity = current_quantity + p_quantity;
END //

DROP PROCEDURE IF EXISTS sp_add_sale;
CREATE PROCEDURE sp_add_sale(
    IN p_pond_id INT,
    IN p_vendor_id INT,
    IN p_species_id INT,
    IN p_size_sold VARCHAR(50),
    IN p_sale_date DATE,
    IN p_quantity_sold INT,
    IN p_weight_total DECIMAL(10,2),
    IN p_price_per_unit DECIMAL(12,2)
)
BEGIN
    INSERT INTO fish_sale (pond_id, vendor_id, species_id, size_sold, sale_date, quantity_sold, weight_total, price_per_unit)
    VALUES (p_pond_id, p_vendor_id, p_species_id, p_size_sold, p_sale_date, p_quantity_sold, p_weight_total, p_price_per_unit);
    
    UPDATE pond_inventory 
    SET current_quantity = current_quantity - p_quantity_sold
    WHERE pond_id = p_pond_id AND species_id = p_species_id;
END //

DELIMITER ;

-- ================================================================================
-- SAMPLE DATA
-- ================================================================================

INSERT INTO users (username, password, full_name, role) VALUES 
('admin', 'admin123', 'ผู้ดูแลระบบ', 'admin'),
('somchai', 'pass123', 'สมชัย ใจดี', 'owner'),
('vendor_keng', 'v123', 'เก่งกาจ พ่อค้าปลา', 'vendor'),
('trader_meee', 't123', 'มานี มีทรัพย์', 'trader');

INSERT INTO owners (owner_name, phone_number, address) VALUES 
('สมชัย ใจดี', '0812345678', '123 จ.นครราชสีมา'),
('มานี มีปลา', '0898765432', '456 จ.มหาสารคาม');

INSERT INTO vendors (vendor_name, phone_number, address) VALUES 
('เฮียปลา สดๆ', '0811111111', 'ตลาดปลากลาง'),
('เจ๊ปลา พาเพลิน', '0822222222', 'เขตเมืองใหม่');

INSERT INTO fish_categories (category_name, description) VALUES 
('ปลาน้ำจืด', 'อาศัยในแหล่งน้ำจืดทั่วไป'),
('ปลาทะเล', 'อาศัยในน้ำเค็ม');

INSERT INTO fish_species (category_id, species_name, description, min_temp, max_temp) VALUES 
(1, 'ปลาทับ', 'ปลาเศรษฐกิจเลี้ยงง่าย โตไว', 25, 32),
(1, 'ปลาดุก', 'ปลาทนทาน เลี้ยงได้ทุกสภาพน้ำ', 20, 30),
(1, 'ปลานิล', 'เนื้อดี ตลาดต้องการสูง', 24, 30);

INSERT INTO ponds (owner_id, pond_name, location, area, capacity) VALUES 
(1, 'กระชัง 1-เหนือ', 'โซนแม่น้ำทิศเหนือ', 25.0, 1000),
(1, 'กระชัง 2-เหนือ', 'โซนแม่น้ำทิศเหนือ', 25.0, 1000),
(2, 'กระชังมานี 1', 'โซนริมตลิ่งทิศใต้', 30.0, 1200);

CALL sp_add_purchase(1, 1, 1, 'คละ', 4, 'ส้มแดง', '3 นิ้ว', 1000, 5.00, '2024-03-01');
CALL sp_add_purchase(2, 1, 2, 'คละ', 2, 'ดำ', '2 นิ้ว', 500, 8.00, '2024-03-05');

INSERT INTO daily_feeding (pond_id, feeding_date, feed_stage, feed_quantity, feed_cost) VALUES 
(1, '2024-03-10', 'รุ่น', 5.5, 200.00),
(1, '2024-03-11', 'รุ่น', 5.5, 200.00),
(2, '2024-03-10', 'อนุบาล', 3.0, 120.00);

CALL sp_add_sale(1, 1, 1, '1 กก./ตัว', '2024-03-20', 200, 200.0, 15.00);
