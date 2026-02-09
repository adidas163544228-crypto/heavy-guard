import { Database } from "../db/database.js";
import { validateEmployee, ROLES, STATUSES, SKILLS } from "../models/employee.js";

export class EmployeeAgent {
  constructor(dbPath) {
    this.db = new Database(dbPath);
    this.history = [];
  }

  _log(action, details) {
    this.history.push({
      action,
      details,
      timestamp: new Date().toISOString(),
    });
  }

  // ── CRUD ──────────────────────────────────────────────

  addEmployee(data) {
    const validation = validateEmployee(data);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    const existing = this.db
      .getAll()
      .find((e) => e.email === data.email && e.status !== "terminated");
    if (existing) {
      return {
        success: false,
        errors: ["Employee with this email already exists"],
      };
    }

    const employee = this.db.insert({
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role,
      department: data.department,
      salary: data.salary || 0,
      skills: data.skills || [],
      status: data.status || "active",
      phone: data.phone || "",
      startDate: data.startDate || new Date().toISOString().split("T")[0],
      notes: data.notes || "",
    });

    this._log("ADD", `Added employee: ${employee.name} (ID: ${employee.id})`);
    return { success: true, employee };
  }

  updateEmployee(id, fields) {
    const existing = this.db.getById(id);
    if (!existing) {
      return { success: false, errors: ["Employee not found"] };
    }

    const merged = { ...existing, ...fields };
    const validation = validateEmployee(merged);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    const updated = this.db.update(id, fields);
    this._log("UPDATE", `Updated employee ID ${id}: ${JSON.stringify(fields)}`);
    return { success: true, employee: updated };
  }

  removeEmployee(id) {
    const existing = this.db.getById(id);
    if (!existing) {
      return { success: false, errors: ["Employee not found"] };
    }

    const updated = this.db.update(id, { status: "terminated" });
    this._log("TERMINATE", `Terminated employee: ${existing.name} (ID: ${id})`);
    return { success: true, employee: updated };
  }

  deleteEmployee(id) {
    const existing = this.db.getById(id);
    if (!existing) {
      return { success: false, errors: ["Employee not found"] };
    }

    this.db.delete(id);
    this._log("DELETE", `Permanently deleted employee: ${existing.name} (ID: ${id})`);
    return { success: true };
  }

  getEmployee(id) {
    const employee = this.db.getById(id);
    if (!employee) return { success: false, errors: ["Employee not found"] };
    return { success: true, employee };
  }

  listEmployees(filters = {}) {
    let employees = this.db.getAll();

    if (filters.status) {
      employees = employees.filter((e) => e.status === filters.status);
    }
    if (filters.department) {
      employees = employees.filter((e) => e.department === filters.department);
    }
    if (filters.role) {
      employees = employees.filter((e) => e.role === filters.role);
    }
    if (filters.skill) {
      employees = employees.filter((e) => e.skills?.includes(filters.skill));
    }

    return { success: true, employees, count: employees.length };
  }

  // ── Search ────────────────────────────────────────────

  searchEmployees(query) {
    const q = query.toLowerCase();
    const employees = this.db.query(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q)
    );
    return { success: true, employees, count: employees.length };
  }

  // ── Department Management ─────────────────────────────

  getDepartments() {
    return this.db.getDepartments();
  }

  getEmployeesByDepartment(department) {
    const employees = this.db.query(
      (e) => e.department === department && e.status === "active"
    );
    return { success: true, department, employees, count: employees.length };
  }

  // ── Reports ───────────────────────────────────────────

  generateReport() {
    const all = this.db.getAll();
    const active = all.filter((e) => e.status === "active");

    const byDepartment = {};
    const byRole = {};
    const byStatus = {};

    for (const emp of all) {
      byDepartment[emp.department] = (byDepartment[emp.department] || 0) + 1;
      byRole[emp.role] = (byRole[emp.role] || 0) + 1;
      byStatus[emp.status] = (byStatus[emp.status] || 0) + 1;
    }

    const salaries = active.filter((e) => e.salary > 0).map((e) => e.salary);
    const totalSalary = salaries.reduce((a, b) => a + b, 0);

    return {
      success: true,
      report: {
        totalEmployees: all.length,
        activeEmployees: active.length,
        byDepartment,
        byRole,
        byStatus,
        salary: {
          total: totalSalary,
          average: salaries.length ? Math.round(totalSalary / salaries.length) : 0,
          min: salaries.length ? Math.min(...salaries) : 0,
          max: salaries.length ? Math.max(...salaries) : 0,
        },
      },
    };
  }

  getSkillMatrix() {
    const active = this.db.query((e) => e.status === "active");
    const skillMap = {};

    for (const emp of active) {
      for (const skill of emp.skills || []) {
        if (!skillMap[skill]) skillMap[skill] = [];
        skillMap[skill].push({ id: emp.id, name: emp.name, role: emp.role });
      }
    }

    return { success: true, skills: skillMap };
  }

  getHistory() {
    return [...this.history];
  }

  // ── Helpers ───────────────────────────────────────────

  static getRoles() {
    return ROLES;
  }

  static getStatuses() {
    return STATUSES;
  }

  static getSkillsList() {
    return SKILLS;
  }
}
