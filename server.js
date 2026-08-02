import express from 'express';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Initialize SQLite Database file nexuspay.db
const dbPath = path.join(__dirname, 'nexuspay.db');
const db = new Database(dbPath);

console.log(`Connected to SQLite Database at ${dbPath}`);

// Run Schema from database.sql
const schemaSql = fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf-8');
db.exec(schemaSql);

// Seed Initial Data if employees table is empty
const countRow = db.prepare('SELECT COUNT(*) as count FROM employees').get();
if (countRow.count === 0) {
  console.log('Seeding initial employee dataset into SQL Database...');
  
  // 50+ Employees Initial Dataset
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

  const insertEmp = db.prepare(`
    INSERT INTO employees (id, name, role, department, email, phone, avatar, status, employment_type, join_date, base_salary_monthly, bonus_rate_num, location)
    VALUES (@id, @name, @role, @department, @email, '+91 98765 43210', @avatar, 'Active', 'Full-time', 'Jan 15, 2022', @baseSalaryMonthly, @bonusRateNum, 'Bengaluru, KA')
  `);

  const insertPayroll = db.prepare(`
    INSERT INTO payroll_records (id, emp_id, name, role, department, avatar, normal_salary, bonus, unpaid_leave_days, deductions, final_amount, paid_amount, remaining_amount, status)
    VALUES (@id, @emp_id, @name, @role, @department, @avatar, @normal_salary, @bonus, @unpaid_leave_days, @deductions, @final_amount, 0, @final_amount, 'Pending')
  `);

  const insertMany = db.transaction((rows) => {
    rows.forEach((r, idx) => {
      insertEmp.run(r);
      const normal_salary = r.baseSalaryMonthly;
      const unpaid_leave_days = idx % 3;
      const deductions = Math.round((normal_salary / 22) * unpaid_leave_days);
      const bonus = Math.round((normal_salary * r.bonusRateNum) / 100);
      const final_amount = Math.max(0, normal_salary - deductions + bonus);

      insertPayroll.run({
        id: `PR-${r.id}`,
        emp_id: r.id,
        name: r.name,
        role: r.role,
        department: r.department,
        avatar: r.avatar,
        normal_salary,
        bonus,
        unpaid_leave_days,
        deductions,
        final_amount
      });
    });
  });

  insertMany(initialData);
  console.log('SQL Database populated with initial employee dataset!');
}

// ============================================================
// API ROUTES FOR FRONTEND / CONTEXT INTEGRATION
// ============================================================

// 1. GET ALL EMPLOYEES FROM SQL
app.get('/api/employees', (req, res) => {
  try {
    const employees = db.prepare(`
      SELECT 
        id, name, role, department, email, phone, avatar, status,
        employment_type as employmentType, join_date as joinDate,
        ('₹' || CAST(CAST(base_salary_monthly * 12 AS INT) AS TEXT)) as baseSalary,
        (CAST(CAST(bonus_rate_num AS INT) AS TEXT) || '%') as bonusRate,
        location
      FROM employees
      ORDER BY id ASC
    `).all();

    res.json({ success: true, data: employees });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. GET ALL PAYROLL RECORDS FROM SQL
app.get('/api/payroll', (req, res) => {
  try {
    const payroll = db.prepare(`
      SELECT 
        id, emp_id as empId, name, role, department, avatar,
        normal_salary as normalSalary, bonus, unpaid_leave_days as unpaidLeaveDays,
        deductions, final_amount as finalAmount, paid_amount as paidAmount,
        remaining_amount as remainingAmount, status
      FROM payroll_records
      ORDER BY emp_id ASC
    `).all();

    res.json({ success: true, data: payroll });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. POST ADD NEW EMPLOYEE WITH HR PASSWORD ('loki 123') VERIFICATION
app.post('/api/employees', (req, res) => {
  try {
    const { name, role, department, email, baseSalaryMonthly, bonusRateNum, password } = req.body;

    // Verify Password 'loki 123'
    if (password !== 'loki 123') {
      return res.status(401).json({ success: false, error: 'Incorrect HR Password! Verification failed.' });
    }

    if (!name) {
      return res.status(400).json({ success: false, error: 'Name is required.' });
    }

    const countRow = db.prepare('SELECT COUNT(*) as count FROM employees').get();
    const newId = `EMP-${1000 + countRow.count + 1}`;
    const avatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

    const empObj = {
      id: newId,
      name,
      role: role || 'Software Specialist',
      department: department || 'Engineering',
      email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@leadinc.com`,
      phone: '+91 98765 12345',
      avatar,
      status: 'Active',
      employment_type: 'Full-time',
      join_date: 'Aug 01, 2026',
      base_salary_monthly: parseFloat(baseSalaryMonthly) || 10000,
      bonus_rate_num: parseFloat(bonusRateNum) || 10,
      location: 'Bengaluru, KA'
    };

    const insertEmp = db.prepare(`
      INSERT INTO employees (id, name, role, department, email, phone, avatar, status, employment_type, join_date, base_salary_monthly, bonus_rate_num, location)
      VALUES (@id, @name, @role, @department, @email, @phone, @avatar, @status, @employment_type, @join_date, @base_salary_monthly, @bonus_rate_num, @location)
    `);

    const normal_salary = empObj.base_salary_monthly;
    const unpaid_leave_days = 0;
    const deductions = 0;
    const bonus = Math.round((normal_salary * empObj.bonus_rate_num) / 100);
    const final_amount = Math.max(0, normal_salary - deductions + bonus);

    const insertPayroll = db.prepare(`
      INSERT INTO payroll_records (id, emp_id, name, role, department, avatar, normal_salary, bonus, unpaid_leave_days, deductions, final_amount, paid_amount, remaining_amount, status)
      VALUES (@id, @emp_id, @name, @role, @department, @avatar, @normal_salary, @bonus, 0, 0, @final_amount, 0, @final_amount, 'Pending')
    `);

    db.transaction(() => {
      insertEmp.run(empObj);
      insertPayroll.run({
        id: `PR-${newId}`,
        emp_id: newId,
        name: empObj.name,
        role: empObj.role,
        department: empObj.department,
        avatar: empObj.avatar,
        normal_salary,
        bonus,
        final_amount
      });
    })();

    console.log(`[SQL DB] Added New Employee ${name} (#${newId}) into SQL Database!`);

    res.json({
      success: true,
      message: `Employee ${name} added successfully into SQL Database!`,
      data: { id: newId, ...empObj }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. POST PROCESS PAYROLL PAYMENT (UPDATE SQL RECORD)
app.post('/api/payroll/pay', (req, res) => {
  try {
    const { empId, payAmount } = req.body;

    const record = db.prepare('SELECT * FROM payroll_records WHERE emp_id = ?').get(empId);
    if (!record) {
      return res.status(404).json({ success: false, error: 'Payroll record not found.' });
    }

    const newPaid = Math.min(record.final_amount, record.paid_amount + payAmount);
    const newRemaining = Math.max(0, record.final_amount - newPaid);
    const newStatus = newRemaining === 0 ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending';

    db.prepare(`
      UPDATE payroll_records
      SET paid_amount = ?, remaining_amount = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE emp_id = ?
    `).run(newPaid, newRemaining, newStatus, empId);

    console.log(`[SQL DB] Updated Payroll for ${empId}: Paid = ₹${newPaid}, Remaining = ₹${newRemaining}, Status = ${newStatus}`);

    res.json({ success: true, message: 'Payroll payment updated in SQL DB.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`NexusPay SQL Backend Server running at http://localhost:${PORT}`);
});
