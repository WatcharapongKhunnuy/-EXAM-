-- ================================================================================
-- 06_ADD_MORE_SAMPLE_DATA.sql
-- เพิ่มข้อมูลตัวอย่างให้ครบทุก Field ในทุกตาราง (Thai Language Support)
-- ================================================================================

USE fish_farm_management_db;

SET NAMES utf8mb4;

-- 1. เพิ่มผู้ใช้งานเพิ่มเติม (Users)
INSERT IGNORE INTO users (username, password, full_name, role) VALUES 
('trader_jane', 'jane456', 'เจนจิรา พาณิชย์', 'trader'),
('owner_keng', 'keng789', 'เก่งกาจ เลี้ยงปลา', 'owner');

-- 2. เพิ่มเจ้าของกระชังเพิ่มเติม (Owners)
INSERT IGNORE INTO owners (owner_name, phone_number, address) VALUES 
('ลุงบุญมี มีทรัพย์', '0851234455', '99 หมู่ 4 ต.ในเมือง อ.เมือง จ.ขอนแก่น'),
('ป้าสมศรี ดีงาม', '0867778899', '21/5 ถ.มิตรภาพ ต.ปากช่อง อ.ปากช่อง จ.นครราชสีมา');

-- 3. เพิ่มพ่อค้า/ผู้รวบรวมเพิ่มเติม (Vendors)
INSERT IGNORE INTO vendors (vendor_name, phone_number, address) VALUES 
('บริษัท สัตว์น้ำไทย จำกัด', '021234567', 'อาคารซีพีทาวเวอร์ ถ.สีลม กรุงเทพฯ'),
('แพปลาเฮียกวง', '0815556677', 'สะพานปลาสมุทรสาคร จ.สมุทรสาคร');

-- 4. เพิ่มหมวดหมู่ปลาเพิ่มเติม (Fish Categories)
INSERT IGNORE INTO fish_categories (category_name, description) VALUES 
('ปลาน้ำกร่อย', 'อาศัยในบริเวณปากแม่น้ำที่มีน้ำจืดผสมน้ำเค็ม'),
('ปลาน้ำเย็น', 'ปลาที่ต้องการอุณหภูมิน้ำต่ำกว่า 20 องศาเซลเซียส');

-- 5. เพิ่มชนิดปลาเพิ่มเติมและใส่ข้อมูลเกณฑ์น้ำให้ครบ (Fish Species)
INSERT IGNORE INTO fish_species (category_id, species_name, description, min_temp, max_temp, min_ph, max_ph, min_hardness, max_hardness, ideal_salinity) VALUES 
(3, 'ปลากะพงขาว', 'ปลาเศรษฐกิจเลี้ยงได้ทั้งน้ำเค็มและน้ำกร่อย', 26.00, 32.00, 7.5, 8.5, 150.00, 300.00, 15.00),
(1, 'ปลาช่อน', 'ปลาพื้นบ้านไทย รสชาติดี มีราคาสูง', 24.00, 30.00, 6.5, 7.5, 50.00, 150.00, 0.00),
(4, 'ปลาเทราต์', 'ปลาเขตหนาวที่ต้องการน้ำไหลและเย็น', 10.00, 18.00, 6.8, 8.0, 100.00, 200.00, 0.00);

-- 6. เพิ่มกระชังเพิ่มเติม (Ponds)
INSERT IGNORE INTO ponds (owner_id, pond_name, location, area, capacity, status) VALUES 
(3, 'กระชังลุงบุญมี 1', 'ลุ่มแม่น้ำชี โซน A', 50.00, 2000, 'active'),
(3, 'กระชังลุงบุญมี 2', 'ลุ่มแม่น้ำชี โซน A', 50.00, 2000, 'active'),
(4, 'บ่อป้าสมศรี 1', 'ที่ดินส่วนบุคคล อ.ปากช่อง', 100.00, 5000, 'inactive');

-- 7. บันทึกการซื้อปลาเข้าเพิ่มเติม (Fish Purchase)
-- ใช้ Stored Procedure sp_add_purchase(pond_id, vendor_id, species_id, gender, age, color, size, quantity, price_per_unit, purchase_date)
CALL sp_add_purchase(4, 3, 4, 'คละ', 8, 'เงินขาว', '10 ซม.', 1500, 12.50, '2024-03-15');
CALL sp_add_purchase(5, 4, 5, 'เมีย', 12, 'ลายจุด', '20 ซม.', 800, 45.00, '2024-03-20');

-- 8. บันทึกการให้อาหารเพิ่มเติม (Daily Feeding)
INSERT IGNORE INTO daily_feeding (pond_id, feeding_date, feed_stage, feed_quantity, feed_cost) VALUES 
(4, '2024-03-16', 'รุ่น', 10.0, 450.00),
(4, '2024-03-17', 'รุ่น', 10.5, 470.00),
(5, '2024-03-21', 'ขุน', 15.0, 650.00),
(1, '2024-03-25', 'ขุน', 20.0, 800.00);

-- 9. บันทึกการขายปลาเพิ่มเติม (Fish Sale)
-- ใช้ Stored Procedure sp_add_sale(pond_id, vendor_id, species_id, size_sold, sale_date, quantity_sold, weight_total, price_per_unit)
CALL sp_add_sale(4, 4, 4, 'ขนาดจาน', '2024-03-26', 500, 450.5, 85.00);
CALL sp_add_sale(2, 3, 2, 'ไซส์ใหญ่', '2024-03-26', 100, 120.0, 60.00);

-- 10. บันทึกคุณภาพน้ำ (Water Quality Logs)
INSERT IGNORE INTO water_quality_logs (pond_id, record_date, temperature, ph_level, hardness, salinity, recorded_by, notes) VALUES 
(1, NOW(), 29.5, 7.2, 120.0, 0.0, 'สมชัย', 'น้ำใสปกติ'),
(4, NOW(), 28.0, 8.1, 280.0, 14.5, 'ลุงบุญมี', 'เตรียมน้ำสำหรับปลากะพง'),
(5, NOW(), 26.5, 7.0, 110.0, 0.0, 'ป้าสมศรี', 'เช็คก่อนปล่อยปลา'),
(2, '2024-03-25 10:00:00', 27.5, 6.8, 105.0, 0.0, 'สมชัย', 'ฝนตกหนัก น้ำขุ่นเล็กน้อย');
