-- ============================================================
-- NEXUSPAY EXECUTIVE HR & PAYROLL SQL DATABASE SCHEMA
-- File: database.sql
-- Compatible with: MySQL Workbench 8.0
-- ============================================================

-- Create the database (run this in MySQL Workbench)
CREATE DATABASE IF NOT EXISTS nexuspay_db;
USE nexuspay_db;

-- 1. EMPLOYEES TABLE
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

-- 2. PAYROLL RECORDS TABLE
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

-- 3. ATTENDANCE LOGS TABLE
CREATE TABLE IF NOT EXISTS attendance_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emp_id VARCHAR(50) NOT NULL,
    log_date DATE NOT NULL,
    status ENUM('Present', 'Absent', 'On Leave') DEFAULT 'Present',
    unpaid_days INTEGER DEFAULT 0,
    FOREIGN KEY (emp_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- INDEXES FOR FAST QUERY PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_employees_dept ON employees(department);
CREATE INDEX IF NOT EXISTS idx_payroll_status ON payroll_records(status);
CREATE INDEX IF NOT EXISTS idx_payroll_emp_id ON payroll_records(emp_id);
