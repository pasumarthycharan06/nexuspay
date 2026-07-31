import React, { createContext, useContext, useState } from 'react';
import { INDIAN_EMPLOYEES_DATA } from '../data/indianEmployees';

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
  normalSalary: number; // Base monthly salary
  bonus: number;
  unpaidLeaveDays: number;
  deductions: number; // Calculated from unpaid leave days
  finalAmount: number; // normalSalary + bonus - deductions
  paidAmount: number;
  remainingAmount: number;
  status: 'Pending' | 'Partial' | 'Paid';
}

interface NexusPayContextType {
  employees: NexusEmployee[];
  payrollRecords: NexusPayrollRecord[];
  updateUnpaidLeave: (empId: string, days: number) => void;
  updateEmployeeSalary: (empId: string, newBaseSalary: number, newBonus: number) => void;
  processPayment: (empId: string, payAmount: number) => void;
}

const NexusPayContext = createContext<NexusPayContextType | undefined>(undefined);

export const NexusPayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [employees, setEmployees] = useState<NexusEmployee[]>(INDIAN_EMPLOYEES_DATA);

  // Initialize unified synchronized payroll data
  const [payrollRecords, setPayrollRecords] = useState<NexusPayrollRecord[]>(() =>
    INDIAN_EMPLOYEES_DATA.map((emp, idx) => {
      const numSalary = parseInt(emp.baseSalary.replace(/[^0-9]/g, '')) || 90000;
      const normalSalary = Math.round(numSalary / 12);
      const unpaidLeaveDays = idx % 3;
      const deductions = Math.round((normalSalary / 22) * unpaidLeaveDays);
      const bonusRateNum = parseInt(emp.bonusRate.replace(/[^0-9]/g, '')) || 10;
      const bonus = Math.round((normalSalary * bonusRateNum) / 100);
      const finalAmount = Math.max(0, normalSalary - deductions + bonus);

      return {
        id: `PR-${emp.id}`,
        empId: emp.id,
        name: emp.name,
        role: emp.role,
        department: emp.department,
        avatar: emp.avatar,
        normalSalary,
        bonus,
        unpaidLeaveDays,
        deductions,
        finalAmount,
        paidAmount: 0,
        remainingAmount: finalAmount,
        status: 'Pending',
      };
    })
  );

  // 1. Sync Attendance Unpaid Leave ➔ Payroll Deductions & Remaining
  const updateUnpaidLeave = (empId: string, days: number) => {
    setPayrollRecords((prev) =>
      prev.map((rec) => {
        if (rec.empId === empId) {
          const newDeductions = Math.round((rec.normalSalary / 22) * days);
          const newFinal = Math.max(0, rec.normalSalary - newDeductions + rec.bonus);
          const newRemaining = Math.max(0, newFinal - rec.paidAmount);
          const newStatus = newRemaining === 0 ? 'Paid' : rec.paidAmount > 0 ? 'Partial' : 'Pending';

          return {
            ...rec,
            unpaidLeaveDays: days,
            deductions: newDeductions,
            finalAmount: newFinal,
            remainingAmount: newRemaining,
            status: newStatus,
          };
        }
        return rec;
      })
    );
  };

  // 2. Sync Employee Directory Salary/Bonus ➔ Payroll Record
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

          return {
            ...rec,
            normalSalary: newBaseSalary,
            bonus: newBonus,
            finalAmount: newFinal,
            remainingAmount: newRemaining,
            status: newStatus,
          };
        }
        return rec;
      })
    );
  };

  // 3. Sync Payroll Payments (Entire or Custom Partial Payment)
  const processPayment = (empId: string, payAmount: number) => {
    setPayrollRecords((prev) =>
      prev.map((rec) => {
        if (rec.empId === empId) {
          const newPaid = Math.min(rec.finalAmount, rec.paidAmount + payAmount);
          const newRemaining = Math.max(0, rec.finalAmount - newPaid);
          const newStatus = newRemaining === 0 ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending';

          return {
            ...rec,
            paidAmount: newPaid,
            remainingAmount: newRemaining,
            status: newStatus,
          };
        }
        return rec;
      })
    );
  };

  return (
    <NexusPayContext.Provider
      value={{
        employees,
        payrollRecords,
        updateUnpaidLeave,
        updateEmployeeSalary,
        processPayment,
      }}
    >
      {children}
    </NexusPayContext.Provider>
  );
};

export const useNexusPay = () => {
  const context = useContext(NexusPayContext);
  if (!context) {
    throw new Error('useNexusPay must be used within a NexusPayProvider');
  }
  return context;
};
