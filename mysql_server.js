import express from 'express';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || 'root123',
  database: process.env.MYSQL_DATABASE || 'nexuspay_db',
  port: parseInt(process.env.MYSQL_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// ============================================================
// AUTO-INITIALIZE SCHEMA & SEED DATA
// ============================================================
async function initMySQL() {
  try {
    // Create DB if not exists
    const rootConn = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || 'root123',
      port: parseInt(process.env.MYSQL_PORT || '3306')
    });
    await rootConn.query('CREATE DATABASE IF NOT EXISTS nexuspay_db;');
    await rootConn.end();

    // EMPLOYEES TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(255) NOT NULL,
        department VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(50),
        avatar TEXT,
        status VARCHAR(50) DEFAULT 'Active',
        employment_type VARCHAR(50) DEFAULT 'Full-time',
        join_date VARCHAR(50),
        base_salary_monthly DOUBLE NOT NULL,
        bonus_rate_num DOUBLE DEFAULT 10.0,
        location VARCHAR(255) DEFAULT 'Bengaluru, KA',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // PAYROLL RECORDS TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS payroll_records (
        id VARCHAR(50) PRIMARY KEY,
        emp_id VARCHAR(50) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(255) NOT NULL,
        department VARCHAR(100) NOT NULL,
        avatar TEXT,
        normal_salary DOUBLE NOT NULL,
        bonus DOUBLE DEFAULT 0,
        unpaid_leave_days INT DEFAULT 0,
        deductions DOUBLE DEFAULT 0,
        final_amount DOUBLE NOT NULL,
        paid_amount DOUBLE DEFAULT 0,
        remaining_amount DOUBLE NOT NULL,
        status VARCHAR(50) DEFAULT 'Pending',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (emp_id) REFERENCES employees(id) ON DELETE CASCADE
      );
    `);

    // ATTENDANCE LOGS TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS attendance_logs (
        id INT PRIMARY KEY AUTO_INCREMENT,
        emp_id VARCHAR(50) NOT NULL,
        log_date DATE NOT NULL,
        status ENUM('Present', 'Absent', 'On Leave') DEFAULT 'Present',
        unpaid_days INTEGER DEFAULT 0,
        UNIQUE KEY unique_emp_date (emp_id, log_date),
        FOREIGN KEY (emp_id) REFERENCES employees(id) ON DELETE CASCADE
      );
    `);

    // AUTH USERS TABLE (Login Credentials)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS auth_users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        company_name VARCHAR(255) NOT NULL,
        full_name VARCHAR(255),
        role VARCHAR(50) DEFAULT 'admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed default admin user if none exist
    const [userCount] = await pool.query('SELECT COUNT(*) as count FROM auth_users');
    if (userCount[0].count === 0) {
      await pool.query(
        `INSERT INTO auth_users (email, password, company_name, full_name, role)
         VALUES (?, ?, ?, ?, ?)`,
        ['admin@nexuspay.com', 'admin123', 'Lead Inc.', 'Admin User', 'admin']
      );
      console.log('[MySQL] Seeded default admin user: admin@nexuspay.com / admin123');
    }

    // Seed employees if empty
    const [counts] = await pool.query('SELECT COUNT(*) as count FROM employees');
    if (counts[0].count === 0) {
      const initialData = [
        { id: 'EMP-1001', name: 'Aarav Sharma', role: 'Principal Software Engineer', department: 'Engineering', email: 'aarav.sharma@leadinc.com', baseSalaryMonthly: 10000, bonusRateNum: 15, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' },
        { id: 'EMP-1002', name: 'Ananya Patel', role: 'Lead Product Manager', department: 'Marketing', email: 'ananya.patel@leadinc.com', baseSalaryMonthly: 8167, bonusRateNum: 12, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80' },
        { id: 'EMP-1003', name: 'Rohan Verma', role: 'DevOps & Cloud Architect', department: 'Engineering', email: 'rohan.verma@leadinc.com', baseSalaryMonthly: 9167, bonusRateNum: 14, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80' },
        { id: 'EMP-1004', name: 'Priya Sundaram', role: 'Lead UI/UX Designer', department: 'Engineering', email: 'priya.sundaram@leadinc.com', baseSalaryMonthly: 7333, bonusRateNum: 10, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
        { id: 'EMP-1005', name: 'Vikramaditya Singh', role: 'VP of Engineering', department: 'Engineering', email: 'vikram.singh@leadinc.com', baseSalaryMonthly: 12500, bonusRateNum: 20, avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80' },
        { id: 'EMP-1006', name: 'Kavya Reddy', role: 'HR Director', department: 'HR', email: 'kavya.reddy@leadinc.com', baseSalaryMonthly: 7667, bonusRateNum: 10, avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80' },
        { id: 'EMP-1007', name: 'Rahul Deshmukh', role: 'Senior Marketing Specialist', department: 'Marketing', email: 'rahul.d@leadinc.com', baseSalaryMonthly: 7000, bonusRateNum: 10, avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80' },
        { id: 'EMP-1008', name: 'Sneha Kulkarni', role: 'Senior Financial Analyst', department: 'Finance', email: 'sneha.k@leadinc.com', baseSalaryMonthly: 7167, bonusRateNum: 10, avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80' },
        { id: 'EMP-1009', name: 'Rajesh Iyer', role: 'Enterprise Account Executive', department: 'Sales', email: 'rajesh.i@leadinc.com', baseSalaryMonthly: 9583, bonusRateNum: 15, avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80' },
        { id: 'EMP-1010', name: 'Meera Nair', role: 'Senior Talent Acquisition Partner', department: 'HR', email: 'meera.n@leadinc.com', baseSalaryMonthly: 6800, bonusRateNum: 8, avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80' }
      ];

      for (let i = 0; i < initialData.length; i++) {
        const emp = initialData[i];
        await pool.query(
          `INSERT IGNORE INTO employees (id, name, role, department, email, phone, avatar, status, employment_type, join_date, base_salary_monthly, bonus_rate_num, location)
           VALUES (?, ?, ?, ?, ?, '+91 98765 43210', ?, 'Active', 'Full-time', 'Jan 15, 2022', ?, ?, 'Bengaluru, KA')`,
          [emp.id, emp.name, emp.role, emp.department, emp.email, emp.avatar, emp.baseSalaryMonthly, emp.bonusRateNum]
        );

        const normal_salary = emp.baseSalaryMonthly;
        const bonus = Math.round((normal_salary * emp.bonusRateNum) / 100);
        const unpaid_leave_days = i % 3;
        const deductions = Math.round((normal_salary / 22) * unpaid_leave_days);
        const final_amount = Math.max(0, normal_salary - deductions + bonus);

        await pool.query(
          `INSERT IGNORE INTO payroll_records (id, emp_id, name, role, department, avatar, normal_salary, bonus, unpaid_leave_days, deductions, final_amount, paid_amount, remaining_amount, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'Pending')`,
          [`PR-${emp.id}`, emp.id, emp.name, emp.role, emp.department, emp.avatar, normal_salary, bonus, unpaid_leave_days, deductions, final_amount, final_amount]
        );
      }
      console.log('[MySQL] Seeded 10 employees & payroll records into MySQL!');
    }

    console.log('[MySQL] Database initialized successfully!');
  } catch (err) {
    console.error('[MySQL Init Error]:', err.message);
  }
}

initMySQL();
console.log('NexusPay MySQL Backend connecting to localhost:3306...');

// ============================================================
// AUTH ROUTES — LOGIN & REGISTER
// ============================================================

// POST /api/auth/login — Verify credentials from MySQL
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const [rows] = await pool.query(
      'SELECT * FROM auth_users WHERE email = ? AND password = ?',
      [email.trim().toLowerCase(), password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, error: 'Incorrect email or password. Please try again.' });
    }

    const user = rows[0];
    console.log(`[Auth] Login success: ${user.email} (${user.company_name})`);

    res.json({
      success: true,
      message: 'Login successful!',
      data: {
        id: user.id,
        email: user.email,
        companyName: user.company_name,
        fullName: user.full_name,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/register — Create new account in MySQL
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, companyName, fullName } = req.body;
    if (!email || !password || !companyName) {
      return res.status(400).json({ success: false, error: 'Email, password and company name are required.' });
    }

    // Check if email already exists
    const [existing] = await pool.query('SELECT id FROM auth_users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
    }

    await pool.query(
      `INSERT INTO auth_users (email, password, company_name, full_name, role) VALUES (?, ?, ?, ?, 'admin')`,
      [email.trim().toLowerCase(), password, companyName, fullName || companyName]
    );

    console.log(`[Auth] Registered new user: ${email} (${companyName})`);

    res.json({
      success: true,
      message: 'Account created successfully!',
      data: { email: email.trim().toLowerCase(), companyName, fullName: fullName || companyName }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================
// EMPLOYEE ROUTES
// ============================================================

// GET /api/employees — All employees from MySQL
app.get('/api/employees', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id, name, role, department, email, phone, avatar, status,
        employment_type as employmentType, join_date as joinDate,
        CONCAT('₹', FORMAT(base_salary_monthly * 12, 0)) as baseSalary,
        CONCAT(FORMAT(bonus_rate_num, 0), '%') as bonusRate,
        location
      FROM employees
      ORDER BY id ASC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/employees — Add new employee (HR password required)
app.post('/api/employees', async (req, res) => {
  try {
    const { name, role, department, email, baseSalaryMonthly, bonusRateNum, password } = req.body;

    if (password !== 'loki 123') {
      return res.status(401).json({ success: false, error: 'Incorrect HR Password! Verification failed.' });
    }
    if (!name) {
      return res.status(400).json({ success: false, error: 'Name is required.' });
    }

    const [countRows] = await pool.query('SELECT COUNT(*) as count FROM employees');
    const newId = `EMP-${1000 + countRows[0].count + 1}`;
    const avatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

    const empObj = {
      id: newId, name,
      role: role || 'Software Specialist',
      department: department || 'Engineering',
      email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@leadinc.com`,
      phone: '+91 98765 12345',
      avatar,
      status: 'Active',
      employment_type: 'Full-time',
      join_date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      base_salary_monthly: parseFloat(baseSalaryMonthly) || 10000,
      bonus_rate_num: parseFloat(bonusRateNum) || 10,
      location: 'Bengaluru, KA'
    };

    const normal_salary = empObj.base_salary_monthly;
    const bonus = Math.round((normal_salary * empObj.bonus_rate_num) / 100);
    const final_amount = Math.max(0, normal_salary + bonus);

    await pool.query(
      `INSERT INTO employees (id, name, role, department, email, phone, avatar, status, employment_type, join_date, base_salary_monthly, bonus_rate_num, location)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [empObj.id, empObj.name, empObj.role, empObj.department, empObj.email, empObj.phone, empObj.avatar, empObj.status, empObj.employment_type, empObj.join_date, empObj.base_salary_monthly, empObj.bonus_rate_num, empObj.location]
    );

    await pool.query(
      `INSERT INTO payroll_records (id, emp_id, name, role, department, avatar, normal_salary, bonus, unpaid_leave_days, deductions, final_amount, paid_amount, remaining_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, 0, ?, 'Pending')`,
      [`PR-${newId}`, newId, empObj.name, empObj.role, empObj.department, empObj.avatar, normal_salary, bonus, final_amount, final_amount]
    );

    console.log(`[MySQL] Added Employee ${name} (#${newId})`);
    res.json({ success: true, message: `Employee ${name} added to MySQL!`, data: { id: newId, ...empObj } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================
// PAYROLL ROUTES
// ============================================================

// GET /api/payroll — All payroll records
app.get('/api/payroll', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id, emp_id as empId, name, role, department, avatar,
        normal_salary as normalSalary, bonus, unpaid_leave_days as unpaidLeaveDays,
        deductions, final_amount as finalAmount, paid_amount as paidAmount,
        remaining_amount as remainingAmount, status
      FROM payroll_records
      ORDER BY emp_id ASC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/payroll/pay — Process a payment
app.post('/api/payroll/pay', async (req, res) => {
  try {
    const { empId, payAmount } = req.body;
    const [rows] = await pool.query('SELECT * FROM payroll_records WHERE emp_id = ?', [empId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Payroll record not found.' });
    }

    const record = rows[0];
    const newPaid = Math.min(record.final_amount, record.paid_amount + payAmount);
    const newRemaining = Math.max(0, record.final_amount - newPaid);
    const newStatus = newRemaining === 0 ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending';

    await pool.query(
      `UPDATE payroll_records SET paid_amount = ?, remaining_amount = ?, status = ? WHERE emp_id = ?`,
      [newPaid, newRemaining, newStatus, empId]
    );

    console.log(`[MySQL] Payroll updated for ${empId}: Paid=₹${newPaid}, Remaining=₹${newRemaining}, Status=${newStatus}`);
    res.json({ success: true, message: 'Payroll payment updated in MySQL.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================
// ATTENDANCE ROUTES
// ============================================================

// GET /api/attendance/:empId — Get attendance logs for an employee
app.get('/api/attendance/:empId', async (req, res) => {
  try {
    const { empId } = req.params;
    const [rows] = await pool.query(
      `SELECT id, emp_id as empId, DATE_FORMAT(log_date, '%Y-%m-%d') as logDate, status, unpaid_days as unpaidDays
       FROM attendance_logs WHERE emp_id = ? ORDER BY log_date DESC`,
      [empId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/attendance — Save or update an attendance entry
app.post('/api/attendance', async (req, res) => {
  try {
    const { empId, logDate, status, unpaidDays } = req.body;
    if (!empId || !logDate || !status) {
      return res.status(400).json({ success: false, error: 'empId, logDate, and status are required.' });
    }

    // Upsert: insert or update on duplicate emp_id + log_date
    await pool.query(
      `INSERT INTO attendance_logs (emp_id, log_date, status, unpaid_days)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE status = VALUES(status), unpaid_days = VALUES(unpaid_days)`,
      [empId, logDate, status, unpaidDays || 0]
    );

    // Recalculate unpaid days for payroll
    const [unpaidRows] = await pool.query(
      `SELECT COUNT(*) as unpaidCount FROM attendance_logs WHERE emp_id = ? AND status = 'Absent'`,
      [empId]
    );
    const unpaidCount = unpaidRows[0].unpaidCount;

    const [payRows] = await pool.query('SELECT * FROM payroll_records WHERE emp_id = ?', [empId]);
    if (payRows.length > 0) {
      const rec = payRows[0];
      const newDeductions = Math.round((rec.normal_salary / 22) * unpaidCount);
      const newFinal = Math.max(0, rec.normal_salary - newDeductions + rec.bonus);
      const newRemaining = Math.max(0, newFinal - rec.paid_amount);
      const newStatus = newRemaining === 0 ? 'Paid' : rec.paid_amount > 0 ? 'Partial' : 'Pending';

      await pool.query(
        `UPDATE payroll_records SET unpaid_leave_days = ?, deductions = ?, final_amount = ?, remaining_amount = ?, status = ? WHERE emp_id = ?`,
        [unpaidCount, newDeductions, newFinal, newRemaining, newStatus, empId]
      );
    }

    console.log(`[MySQL] Attendance saved for ${empId} on ${logDate}: ${status}`);
    res.json({ success: true, message: 'Attendance saved and payroll synced.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log(`✅ NexusPay MySQL Backend running at http://localhost:${PORT}`);
  console.log(`   Endpoints: /api/auth/login | /api/auth/register`);
  console.log(`             /api/employees | /api/payroll | /api/attendance/:empId`);
});
