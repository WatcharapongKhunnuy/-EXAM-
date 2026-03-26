================================================================================
ระบบจัดการการเลี้ยงปลาในกระชัง (Fish Farm Management System)
MASTER GUIDE & PROJECT OVERVIEW
================================================================================

## 📋 ผลการวิเคราะห์และการออกแบบ

### 1. REQUIREMENT ANALYSIS (01_Analysis/)
**ไฟล์: 01_REQUIREMENT_ANALYSIS.txt**

✓ การวิเคราะห์ความต้องการระบบ (6 ข้อ)
✓ Workflow Analysis - ขั้นตอนการเลี้ยงปลา (5 Phase)
✓ Entities & Attributes - 11 ตาราง
✓ Relationship Analysis - ความสัมพันธ์ระหว่าง Entity
✓ Junction Table - POND_INVENTORY (Many-to-Many)
✓ Key Identifiers & Constraints

**Entities ที่สร้าง:**
- OWNERS (เจ้าของ)
- FARMS (ฟาร์ม) 
- PONDS (กระชัง) ← One Farm: Many Ponds
- AQUATIC_SPECIES (ชนิดปลา - Master Data)
- VENDORS (พ่อค้า)
- POND_INVENTORY (สต็อกปลา) ← Many-to-Many Junction
- ANIMAL_PURCHASE (การซื้อปลา)
- DAILY_FEEDING (ให้อาหารรายวัน)
- MEDICINE_TREATMENT (การรักษา)
- ANIMAL_SALE (การขาย)
- EXPENSE (ค่าใช้จ่าย)

**Relationships:**
```
OWNERS (1) ←→ (N) FARMS
FARMS (1) ←→ (N) PONDS
PONDS (M) ←→ (N) AQUATIC_SPECIES via POND_INVENTORY
PONDS (1) ← (N) ANIMAL_PURCHASE
PONDS (1) ← (N) DAILY_FEEDING
PONDS (1) ← (N) MEDICINE_TREATMENT
PONDS (1) ← (N) ANIMAL_SALE
```

---

### 2. NORMALIZATION & ER DIAGRAM (02_Design/)
**ไฟล์: 02_NORMALIZATION_AND_ER_DIAGRAM.txt**

✓ Normalization Process (1NF → 2NF → 3NF → BCNF)
  - ไม่มี Repeating Groups (1NF)
  - ไม่มี Partial Dependencies (2NF)
  - ไม่มี Transitive Dependencies (3NF)
  - ตัว determinant เป็น Candidate Key (BCNF)

✓ Detailed ER Diagram - 11 ตารางพร้อมความสัมพันธ์

✓ Junction Table Design - POND_INVENTORY
  - Composite PK: (PondID, SpeciesID)
  - ป้องกันข้อมูลซ้ำ

✓ Data Flow Analysis - 7 ขั้นตอนการใช้งาน

---

### 3. PHYSICAL DESIGN & SQL SCRIPTS (03_Database/)
**ไฟล์: 01_CREATE_DATABASE_AND_TABLES.sql**

✓ Database Creation (UTF-8 Thai Support)
✓ 11 Table DDL Statements
✓ Primary Key, Foreign Key, Unique Constraints
✓ Indexes Strategy (FK + Search Indexes)
✓ Sample Data Insertion
✓ Data Integrity Rules

**Database Configuration:**
- Engine: InnoDB
- Charset: utf8mb4_unicode_ci
- Collation: Thai Unicode

---

### 4. VIEWS & STORED PROCEDURES (03_Database/)
**ไฟล์: 02_VIEWS_AND_PROCEDURES.sql**

#### 📊 SQL VIEWS (12 Views)
1. `v_owners_summary` - เจ้าของ + จำนวนฟาร์ม
2. `v_farms_detail` - ฟาร์ม + จำนวนกระชัง
3. `v_ponds_detail` - กระชัง + ปริมาณปลา + ชนิด
4. `v_current_inventory` - สต็อกปัจจุบัน
5. `v_purchase_history` - ประวัติการซื้อ
6. `v_feeding_history` - ประวัติการให้อาหาร
7. `v_treatment_history` - ประวัติการรักษา
8. `v_sale_history` - ประวัติการขาย
9. `v_expense_summary` - สรุปค่าใช้จ่าย (GROUP BY ประเภท)
10. `v_pond_cost_by_period` - ต้นทุนต่อกระชัง/ช่วง
11. `v_profitability_analysis` - การวิเคราะห์กำไร-ขาดทุน ✨
12. `v_dashboard_summary` - แดชบอร์ดรวม

#### 🔧 STORED PROCEDURES (6 Procedures)
1. `sp_add_animal_purchase()` - เพิ่มการซื้อ + UPDATE สต็อก (Transaction)
2. `sp_sell_animal()` - บันทึกการขาย + ลดสต็อก (Transaction)
3. `sp_calculate_pond_cost()` - คำนวณต้นทุนต่อกระชัง
4. `sp_calculate_pond_revenue()` - คำนวณรายได้ต่อกระชัง
5. `sp_calculate_profitability()` - คำนวณกำไร-ขาดทุน + ROI ✨
6. `sp_monthly_profitability_report()` - รายงานรายเดือน ✨

---

### 5. WEB APPLICATION (04_WebApp/)
**ไฟล์: 00_WEB_APPLICATION_SETUP.txt**

✓ Node.js + Express.js Architecture
✓ MySQL2 Connection Pool
✓ RESTful API Endpoints
✓ MVC Pattern (Models, Views, Controllers, Routes)

#### 📡 API Endpoints:
```
OWNERS     : GET/POST/PUT/DELETE /api/owners
FARMS      : GET/POST/PUT/DELETE /api/farms
PONDS      : GET/POST/PUT/DELETE /api/ponds
PURCHASE   : GET/POST /api/purchase (using Procedures)
SALE       : GET/POST /api/sale (using Procedures)
REPORTS    : GET /api/reports/dashboard
             GET /api/reports/profitability
             GET /api/reports/monthly
             GET /api/reports/inventory
```

---

### 6. DOCKER DEPLOYMENT (05_Docker/)
**ไฟล์: DOCKER_DEPLOYMENT_GUIDE.txt**

✓ Docker Compose Configuration (3 Services)
✓ MySQL 8.0 Container
✓ PhpMyAdmin Container (Port 8080)
✓ Node.js Web App Container (Port 3000)

#### 🐳 Docker Services:
```yaml
mysql_db:
  - Port: 3306
  - User: fish_user / password123
  - Auto-initialized with SQL scripts

phpmyadmin:
  - Port: 8080
  - Web UI for DB management
  - URL: http://localhost:8080

web_app:
  - Port: 3000
  - Node.js + Express
  - Auto-rebuild on code changes
```

---

## 🚀 QUICK START GUIDE

### Step 1: Prerequisites
- Docker & Docker Compose installed
- Windows/Mac/Linux OS

### Step 2: Project Structure Setup
```
fish_farm_system/
├── 01_Analysis/
├── 02_Design/
├── 03_Database/         ← SQL Scripts
├── 04_WebApp/          ← Node.js Code
│   ├── package.json
│   ├── server.js
│   ├── .env
│   └── [controllers, routes, etc.]
└── 05_Docker/          ← Docker Config
    ├── docker-compose.yml
    ├── Dockerfile
    ├── init_scripts/
    │   ├── 01-create-database.sql
    │   └── 02-insert-sample-data.sql
    └── DOCKER_DEPLOYMENT_GUIDE.txt
```

### Step 3: Prepare Database Scripts
- Copy SQL content จาก `03_Database/*.sql` → `05_Docker/init_scripts/`
- Docker จะ auto-execute scripts เมื่อ MySQL starts

### Step 4: Run Docker
```bash
cd fish_farm_system/05_Docker
docker-compose up -d

# Wait 10-30 seconds for MySQL initialization
docker-compose ps
```

### Step 5: Access Services
- **MySQL**: localhost:3306 (User: fish_user)
- **PhpMyAdmin**: http://localhost:8080
- **Web API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

---

## 📊 Key Features

### ✅ Requirement 1: จัดเก็บข้อมูลเจ้าของและกระชัง
```sql
OWNERS Table + FARMS (1:N) + PONDS (1:N)
API: /api/owners, /api/farms, /api/ponds
```

### ✅ Requirement 2: ระบบซื้อขายผ่านพ่อค้า
```sql
ANIMAL_PURCHASE + VENDORS junction
Procedure: sp_add_animal_purchase()
API: /api/purchase
```

### ✅ Requirement 3: กำหนดชนิดสัตว์น้ำ
```sql
AQUATIC_SPECIES Master Table
POND_INVENTORY Many-to-Many
```

### ✅ Requirement 4: บันทึกปริมาณอาหาร
```sql
DAILY_FEEDING Table
API: /api/feeding
```

### ✅ Requirement 5: รายงานกำไร-ขาดทุน + Dashboard
```sql
View: v_profitability_analysis
View: v_dashboard_summary
Procedure: sp_monthly_profitability_report()
API: /api/reports/profitability
API: /api/reports/monthly
```

### ✅ Requirement 6: Web Application + Docker + Database
```
✓ Web App: Node.js + Express
✓ Database: MySQL 5.7+ in Docker
✓ Procedures: Transaction-safe operations
✓ Views: Real-time reporting
✓ Docker: One-command deployment
```

---

## 🎯 Database Design Principles Applied

### ✓ REAL WORLD ANALYSIS
- ตรงกับงานจริงของการเลี้ยงปลา
- Master Data: AQUATIC_SPECIES (ชนิดปลา)
- Transaction Data: PURCHASE, SALE, FEEDING
- Analytics: PROFITABILITY views

### ✓ WORKFLOW ANALYSIS (Business Process)
1. **INITIATION**: Register → Create Farm → Create Pond
2. **PROCUREMENT**: Buy Fish via Vendor
3. **OPERATION**: Daily Feeding + Medicine
4. **HARVEST**: Sell Fish + Record Revenue
5. **REPORTING**: Profitability Analysis

### ✓ SDLC (Software Development Lifecycle)
1. Requirements → Analysis
2. Design → ER Diagram → Normalization
3. Implementation → SQL + Procedures
4. Deployment → Docker Containers
5. Maintenance → Views for reporting

### ✓ DBLC (Database Development Lifecycle)
1. Planning → Database Specification
2. Design → Normalization (3NF/BCNF)
3. Implementation → Table Creation + Indexes
4. Testing → Sample Data + Queries
5. Deployment → Docker + Backup

### ✓ RDBMS BEST PRACTICES
- ✓ Referential Integrity (FK Constraints)
- ✓ Data Normalization (3NF)
- ✓ Indexes for Performance (FK + Search)
- ✓ Stored Procedures (Business Logic)
- ✓ Views for Reporting
- ✓ Transactions for Data Consistency
- ✓ Character Set Support (Thai UTF-8)
- ✓ Connection Pooling (Performance)

---

## 📈 Example: Calculate Profit for Pond

### Using SQL View:
```sql
SELECT 
    pond_id,
    total_cost,
    total_revenue,
    net_profit,
    roi_percentage
FROM v_profitability_analysis
WHERE pond_id = 1;
```

### Using Stored Procedure:
```sql
CALL sp_calculate_profitability(
    1,              -- pond_id
    @total_cost,
    @total_revenue,
    @net_profit,
    @roi,
    @message
);
```

### Via Web API:
```bash
curl http://localhost:3000/api/reports/profitability?pond_id=1
```

---

## 📝 File Structure Summary

```
01_Analysis/
  └── 01_REQUIREMENT_ANALYSIS.txt (Entities, Relationships, Workflow)

02_Design/
  └── 02_NORMALIZATION_AND_ER_DIAGRAM.txt (3NF Design, ER Diagram)

03_Database/
  ├── 01_CREATE_DATABASE_AND_TABLES.sql (11 Tables + Indexes)
  └── 02_VIEWS_AND_PROCEDURES.sql (12 Views + 6 Procedures)

04_WebApp/
  ├── package.json (Dependencies)
  ├── server.js (Main Entry)
  ├── .env (Configuration)
  ├── config/database.js (Connection Pool)
  ├── routes/ (API Routes)
  ├── controllers/ (Business Logic)
  └── 00_WEB_APPLICATION_SETUP.txt (Setup Guide)

05_Docker/
  ├── docker-compose.yml (3 Services)
  ├── Dockerfile (Web App Image)
  ├── init_scripts/ (Auto DB Setup)
  └── DOCKER_DEPLOYMENT_GUIDE.txt (Deployment Instructions)

README.md (This File)
```

---

## 🔐 Security Considerations

1. **Database passwords** → .env + Docker secrets
2. **SQL Injection** → Parameterized queries (mysql2)
3. **Authentication** → JWT tokens (future enhancement)
4. **CORS** → Configured in Express
5. **Input Validation** → express-validator
6. **Transaction safety** → Stored procedures

---

## 📚 Reference

### Database Connection Details
- Host: localhost
- Port: 3306
- User: fish_user
- Password: password123
- Database: fish_farm_management_db

### Web Application
- Port: 3000
- Framework: Express.js
- Database Driver: mysql2/promise

### Administration Tools
- PhpMyAdmin: http://localhost:8080
- Health Check: http://localhost:3000/health

---

## ✨ Special Features

### 1. Many-to-Many Relationship ✓
**PONDS ↔ AQUATIC_SPECIES** through POND_INVENTORY

### 2. Transaction Safety ✓
**Procedures with COMMIT/ROLLBACK**: sp_add_animal_purchase, sp_sell_animal

### 3. Computed Fields ✓
**Generated Columns**: total_cost, total_revenue (Auto-calculated)

### 4. Real-time Reporting ✓
**12 Views**: Dashboard, Profitability, Inventory, History

### 5. Parameterized Procedures ✓
**6 Stored Procedures**: Business logic at DB level

### 6. Production-Ready ✓
**Docker Deployment**: One-command setup with all dependencies

---

## 🎓 Learning Objectives Achieved

✅ Requirement Analysis & Workflow Analysis
✅ ER Diagram Design from Scratch
✅ Normalization (1NF → 3NF/BCNF)
✅ Physical Database Design
✅ SQL DDL (CREATE TABLE, Constraints)
✅ SQL DML (INSERT, SELECT, UPDATE, DELETE)
✅ Views & Stored Procedures
✅ Transaction Processing
✅ RESTful API Design
✅ Docker Containerization
✅ Real-world application patterns

---

## 🚨 Troubleshooting

### Docker won't start
```bash
docker-compose logs mysql_db
# Check MySQL initialization
docker-compose restart mysql_db
```

### API Connection failed
```bash
docker-compose logs web_app
# Verify DB_HOST=mysql_db in .env
```

### Port already in use
```bash
netstat -ano | findstr :3306
taskkill /PID <pid> /F
```

---

## 📞 Support

For issues or questions:
1. Check logs: `docker-compose logs -f`
2. Verify connectivity: `docker exec fish_farm_db mysql -u fish_user -p password123 -e "SELECT 1;"`
3. Test API: `curl http://localhost:3000/health`

---

## 📄 License

This project is for educational purposes.

================================================================================
ระบบจัดการการเลี้ยงปลาในกระชัง - Successfully Deployed ✓
================================================================================
