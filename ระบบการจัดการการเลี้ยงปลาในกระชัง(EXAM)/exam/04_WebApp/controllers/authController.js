const db = require('../config/database');

// Login Function
exports.login = async (req, res) => {
    try {
        const { username, password, role } = req.body;
        console.log(`Login Attempt: ${username}, Role: ${role}`);

        if (!username || !password || !role) {
            return res.status(400).json({ success: false, message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }

        // ตรวจสอบจากฐานข้อมูล (ในงานจริงควรใช้ bcrypt สำหรับรหัสผ่าน)
        const [users] = await db.query(
            'SELECT * FROM users WHERE username = ? AND password = ? AND role = ?',
            [username, password, role]
        );

        if (users.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'ชื่อผู้ใช้งาน, รหัสผ่าน หรือบทบาทไม่ถูกต้อง' 
            });
        }

        const user = users[0];
        // ส่งข้อมูลผู้ใช้ออกไป (ไม่ส่งรหัสผ่าน)
        res.json({
            success: true,
            user: {
                user_id: user.user_id,
                username: user.username,
                full_name: user.full_name,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Register Function
exports.register = async (req, res) => {
    try {
        const { username, password, full_name, role } = req.body;

        if (!username || !password || !full_name || !role) {
            return res.status(400).json({ success: false, message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }

        // ตรวจสอบว่ามี username นี้หรือยัง
        const [existing] = await db.query('SELECT 1 FROM users WHERE username = ?', [username]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'ชื่อผู้ใช้งานนี้มีผู้อื่นใช้แล้ว' });
        }

        // ไม่อนุญาตให้สมัครเป็น Admin ผ่านหน้าเว็บ
        if (role === 'admin') {
            return res.status(403).json({ success: false, message: 'ไม่สามารถสมัครสมาชิกในบทบาทผู้ดูแลระบบได้' });
        }

        await db.query(
            'INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)',
            [username, password, full_name, role]
        );

        res.status(201).json({ success: true, message: 'สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ' });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
