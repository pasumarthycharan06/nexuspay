import React, { createContext, useContext, useState, useCallback } from 'react';

const API = 'http://localhost:3001';

export interface NexusEmployee {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  avatar: string;
  status: 'Active' | 'On Leave' | 'Terminated';
  employmentType: 'Full-time' | 'Contract' | 'Remote';
  joinDate: string;
  baseSalary: string;
  bonusRate: string;
  location: string;
}

export interface NexusPayrollRecord {
  id: string;
  empId: string;
  name: string;
  role: string;
  department: string;
  avatar: string;
  normalSalary: number;
  bonus: number;
  unpaidLeaveDays: number;
  deductions: number;
  finalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: 'Pending' | 'Partial' | 'Paid';
}

export interface AttendanceLog {
  id?: number;
  empId: string;
  logDate: string; // 'YYYY-MM-DD'
  status: 'Present' | 'Absent' | 'On Leave';
  unpaidDays?: number;
}

interface NexusPayContextType {
  employees: NexusEmployee[];
  payrollRecords: NexusPayrollRecord[];
  loading: boolean;
  refetchAll: () => Promise<void>;
  updateUnpaidLeave: (empId: string, days: number) => void;
  updateEmployeeSalary: (empId: string, newBaseSalary: number, newBonus: number) => void;
  processPayment: (empId: string, payAmount: number) => void;
  addEmployee: (empData: {
    name: string;
    role: string;
    department: string;
    email: string;
    baseSalaryMonthly: number;
    bonusRateNum: number;
    employmentType?: 'Full-time' | 'Contract' | 'Remote';
    location?: string;
  }) => Promise<void>;
  // Attendance
  fetchAttendance: (empId: string) => Promise<AttendanceLog[]>;
  saveAttendance: (log: AttendanceLog) => Promise<void>;
}

const NexusPayContext = createContext<NexusPayContextType | undefined>(undefined);

export const NexusPayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [employees, setEmployees] = useState<NexusEmployee[]>([]);
  const [payrollRecords, setPayrollRecords] = useState<NexusPayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // ─── Fetch all data from MySQL backend ───────────────────────────────────
  const refetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [empRes, payRes] = await Promise.all([
        fetch(`${API}/api/employees`),
        fetch(`${API}/api/payroll`),
      ]);
      const empData = await empRes.json();
      const payData = await payRes.json();

      if (empData.success && empData.data?.length > 0) setEmployees(empData.data);
      if (payData.success && payData.data?.length > 0) setPayrollRecords(payData.data);
    } catch (err) {
      console.warn('[NexusPay] MySQL server offline — using empty state');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  React.useEffect(() => {
    refetchAll();
  }, [refetchAll]);

  // ─── 1. Sync attendance unpaid leave → payroll deductions ────────────────
  const updateUnpaidLeave = (empId: string, days: number) => {
    setPayrollRecords((prev) =>
      prev.map((rec) => {
        if (rec.empId === empId) {
          const newDeductions = Math.round((rec.normalSalary / 22) * days);
          const newFinal = Math.max(0, rec.normalSalary - newDeductions + rec.bonus);
          const newRemaining = Math.max(0, newFinal - rec.paidAmount);
          const newStatus = newRemaining === 0 ? 'Paid' : rec.paidAmount > 0 ? 'Partial' : 'Pending';
          return { ...rec, unpaidLeaveDays: days, deductions: newDeductions, finalAmount: newFinal, remainingAmount: newRemaining, status: newStatus };
        }
        return rec;
      })
    );
  };

  // ─── 2. Update salary in employee list + payroll ─────────────────────────
  const updateEmployeeSalary = (empId: string, newBaseSalary: number, newBonus: number) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === empId ? { ...emp, baseSalary: `₹${(newBaseSalary * 12).toLocaleString()}` } : emp))
    );
    setPayrollRecords((prev) =>
      prev.map((rec) => {
        if (rec.empId === empId) {
          const newFinal = Math.max(0, newBaseSalary - rec.deductions + newBonus);
          const newRemaining = Math.max(0, newFinal - rec.paidAmount);
          const newStatus = newRemaining === 0 ? 'Paid' : rec.paidAmount > 0 ? 'Partial' : 'Pending';
          return { ...rec, normalSalary: newBaseSalary, bonus: newBonus, finalAmount: newFinal, remainingAmount: newRemaining, status: newStatus };
        }
        return rec;
      })
    );
  };

  // ─── 3. Process payroll payment + persist to MySQL ───────────────────────
  const processPayment = (empId: string, payAmount: number) => {
    setPayrollRecords((prev) =>
      prev.map((rec) => {
        if (rec.empId === empId) {
          const newPaid = Math.min(rec.finalAmount, rec.paidAmount + payAmount);
          const newRemaining = Math.max(0, rec.finalAmount - newPaid);
          const newStatus = newRemaining === 0 ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending';
          return { ...rec, paidAmount: newPaid, remainingAmount: newRemaining, status: newStatus };
        }
        return rec;
      })
    );
    // Persist to MySQL
    fetch(`${API}/api/payroll/pay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ empId, payAmount }),
    }).catch(() => {});
  };

  // ─── 4. Add new employee + persist to MySQL ───────────────────────────────
  const addEmployee = async (empData: {
    name: string;
    role: string;
    department: string;
    email: string;
    baseSalaryMonthly: number;
    bonusRateNum: number;
    employmentType?: 'Full-time' | 'Contract' | 'Remote';
    location?: string;
  }) => {
    try {
      const res = await fetch(`${API}/api/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...empData, password: 'loki 123' }),
      });
      const data = await res.json();
      if (data.success) {
        console.log('[NexusPay] Employee persisted to MySQL. Refreshing...');
        await refetchAll(); // Re-sync all data from MySQL after adding
      } else {
        console.error('[NexusPay] Add employee failed:', data.error);
      }
    } catch (err) {
      console.warn('[NexusPay] MySQL offline — employee not persisted');
    }
  };

  // ─── 5. Attendance: fetch logs from MySQL ─────────────────────────────────
  const fetchAttendance = async (empId: string): Promise<AttendanceLog[]> => {
    try {
      const res = await fetch(`${API}/api/attendance/${empId}`);
      const data = await res.json();
      if (data.success) return data.data as AttendanceLog[];
    } catch {}
    return [];
  };

  // ─── 6. Attendance: save a log entry to MySQL ─────────────────────────────
  const saveAttendance = async (log: AttendanceLog): Promise<void> => {
    try {
      await fetch(`${API}/api/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(log),
      });
      // Refresh payroll records to reflect updated deductions
      const payRes = await fetch(`${API}/api/payroll`);
      const payData = await payRes.json();
      if (payData.success && payData.data?.length > 0) setPayrollRecords(payData.data);
    } catch {}
  };

  return (
    <NexusPayContext.Provider
      value={{
        employees,
        payrollRecords,
        loading,
        refetchAll,
        updateUnpaidLeave,
        updateEmployeeSalary,
        processPayment,
        addEmployee,
        fetchAttendance,
        saveAttendance,
      }}
    >
      {children}
    </NexusPayContext.Provider>
  );
};

export const useNexusPay = () => {
  const context = useContext(NexusPayContext);
  if (!context) throw new Error('useNexusPay must be used within a NexusPayProvider');
  return context;
};
