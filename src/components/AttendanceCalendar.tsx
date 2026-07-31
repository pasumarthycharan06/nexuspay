import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, CheckCircle2 } from "lucide-react";

interface AttendanceCalendarProps {
  employeeId?: string;
  employeeName?: string;
  unpaidLeavesCount?: number;
  totalLeavesCount?: number;
}

export function AttendanceCalendar({
  employeeId,
  employeeName,
  unpaidLeavesCount = 1,
  totalLeavesCount = 3,
}: AttendanceCalendarProps = {}) {
  const [currentMonth, setCurrentMonth] = useState("March 2026");

  // Days in month grid scaffold
  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Sample status generator matching clean blue/white theme
  const getDayStatus = (day: number) => {
    if (day % 7 === 0 || day % 7 === 6) return { type: "weekend", label: "Weekend", color: "#64748b", bg: "#f8fafc" };
    if (day === 12 || day === 24) return { type: "leave", label: "Leave", color: "#2563eb", bg: "#eff6ff" };
    if (day === 18) return { type: "absent", label: "Unpaid", color: "#0284c7", bg: "#e0f2fe" };
    return { type: "present", label: "Present", color: "#007BFF", bg: "#f0f9ff" };
  };

  return (
    <div style={{ background: "white", color: "#007BFF", padding: "1.5rem", borderRadius: "16px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
      {/* Header Bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", paddingBottom: "0.75rem", borderBottom: "1px solid #f1f5f9" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <CalendarIcon style={{ width: "1.25rem", height: "1.25rem", color: "#007BFF" }} />
          <h2 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#0f172a" }}>Attendance Calendar</h2>
          {employeeName && (
            <span style={{ fontSize: "0.875rem", background: "#eff6ff", color: "#007BFF", padding: "0.2rem 0.6rem", borderRadius: "9999px", fontWeight: "600" }}>
              {employeeName} {employeeId ? `(${employeeId})` : ""}
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <button style={{ padding: "0.4rem", borderRadius: "8px", border: "1px solid #e2e8f0", background: "white", cursor: "pointer", color: "#475569" }}>
            <ChevronLeft style={{ width: "1rem", height: "1rem" }} />
          </button>
          <span style={{ fontWeight: "700", fontSize: "0.9rem", color: "#1e293b", padding: "0 0.5rem" }}>{currentMonth}</span>
          <button style={{ padding: "0.4rem", borderRadius: "8px", border: "1px solid #e2e8f0", background: "white", cursor: "pointer", color: "#475569" }}>
            <ChevronRight style={{ width: "1rem", height: "1rem" }} />
          </button>
        </div>
      </div>

      {/* Summary Cards Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "0.75rem", marginBottom: "1.25rem" }}>
        <div style={{ padding: "0.75rem 1rem", background: "#f8fafc", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", display: "block" }}>Present Days</span>
          <span style={{ fontSize: "1.25rem", fontWeight: "800", color: "#007BFF" }}>22 Days</span>
        </div>
        <div style={{ padding: "0.75rem 1rem", background: "#eff6ff", borderRadius: "10px", border: "1px solid #bfdbfe" }}>
          <span style={{ fontSize: "0.75rem", color: "#1d4ed8", fontWeight: "600", display: "block" }}>Approved Leaves</span>
          <span style={{ fontSize: "1.25rem", fontWeight: "800", color: "#1e40af" }}>{totalLeavesCount} Days</span>
        </div>
        <div style={{ padding: "0.75rem 1rem", background: "#f0f9ff", borderRadius: "10px", border: "1px solid #bae6fd" }}>
          <span style={{ fontSize: "0.75rem", color: "#0369a1", fontWeight: "600", display: "block" }}>Unpaid Cut Days</span>
          <span style={{ fontSize: "1.25rem", fontWeight: "800", color: "#0284c7" }}>{unpaidLeavesCount} Day</span>
        </div>
      </div>

      {/* Weekdays Header */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "0.5rem", textAlign: "center", marginBottom: "0.5rem" }}>
        {weekDays.map((wd) => (
          <div key={wd} style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", padding: "0.25rem" }}>
            {wd}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "0.5rem" }}>
        {daysInMonth.map((day) => {
          const status = getDayStatus(day);
          return (
            <div
              key={day}
              style={{
                padding: "0.6rem 0.25rem",
                borderRadius: "10px",
                background: status.bg,
                border: "1px solid " + (status.type === "present" ? "#dbeafe" : "#e2e8f0"),
                textAlign: "center",
                transition: "all 0.15s ease",
              }}
            >
              <div style={{ fontSize: "0.85rem", fontWeight: "700", color: "#1e293b" }}>{day}</div>
              <div style={{ fontSize: "0.65rem", fontWeight: "600", color: status.color, marginTop: "0.15rem" }}>
                {status.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AttendanceCalendar;
