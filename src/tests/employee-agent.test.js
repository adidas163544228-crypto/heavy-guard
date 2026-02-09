import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { EmployeeAgent } from "../agent/employee-agent.js";
import { unlinkSync, existsSync } from "fs";

const TEST_DB = "data/test-employees.json";

function cleanup() {
  if (existsSync(TEST_DB)) unlinkSync(TEST_DB);
}

describe("EmployeeAgent", () => {
  let agent;

  beforeEach(() => {
    cleanup();
    agent = new EmployeeAgent(TEST_DB);
  });

  afterEach(() => {
    cleanup();
  });

  const validEmployee = {
    name: "Yossi Cohen",
    email: "yossi@company.com",
    role: "Senior Developer",
    department: "Backend",
    salary: 25000,
    skills: ["Node.js", "TypeScript", "PostgreSQL"],
  };

  describe("addEmployee", () => {
    it("should add a valid employee", () => {
      const result = agent.addEmployee(validEmployee);
      assert.equal(result.success, true);
      assert.equal(result.employee.name, "Yossi Cohen");
      assert.equal(result.employee.id, 1);
      assert.equal(result.employee.status, "active");
    });

    it("should reject duplicate email", () => {
      agent.addEmployee(validEmployee);
      const result = agent.addEmployee(validEmployee);
      assert.equal(result.success, false);
      assert.ok(result.errors[0].includes("already exists"));
    });

    it("should reject invalid email", () => {
      const result = agent.addEmployee({ ...validEmployee, email: "bad" });
      assert.equal(result.success, false);
    });

    it("should reject invalid role", () => {
      const result = agent.addEmployee({ ...validEmployee, role: "King" });
      assert.equal(result.success, false);
    });

    it("should reject empty name", () => {
      const result = agent.addEmployee({ ...validEmployee, name: "" });
      assert.equal(result.success, false);
    });

    it("should auto-increment IDs", () => {
      const r1 = agent.addEmployee(validEmployee);
      const r2 = agent.addEmployee({ ...validEmployee, email: "other@company.com" });
      assert.equal(r1.employee.id, 1);
      assert.equal(r2.employee.id, 2);
    });
  });

  describe("getEmployee", () => {
    it("should return employee by ID", () => {
      agent.addEmployee(validEmployee);
      const result = agent.getEmployee(1);
      assert.equal(result.success, true);
      assert.equal(result.employee.name, "Yossi Cohen");
    });

    it("should return error for missing ID", () => {
      const result = agent.getEmployee(999);
      assert.equal(result.success, false);
    });
  });

  describe("updateEmployee", () => {
    it("should update fields", () => {
      agent.addEmployee(validEmployee);
      const result = agent.updateEmployee(1, { salary: 30000 });
      assert.equal(result.success, true);
      assert.equal(result.employee.salary, 30000);
    });

    it("should reject invalid update", () => {
      agent.addEmployee(validEmployee);
      const result = agent.updateEmployee(1, { role: "Invalid" });
      assert.equal(result.success, false);
    });

    it("should return error for missing employee", () => {
      const result = agent.updateEmployee(999, { salary: 10000 });
      assert.equal(result.success, false);
    });
  });

  describe("removeEmployee (terminate)", () => {
    it("should terminate an employee", () => {
      agent.addEmployee(validEmployee);
      const result = agent.removeEmployee(1);
      assert.equal(result.success, true);
      assert.equal(result.employee.status, "terminated");
    });

    it("should return error for missing employee", () => {
      const result = agent.removeEmployee(999);
      assert.equal(result.success, false);
    });
  });

  describe("deleteEmployee (permanent)", () => {
    it("should permanently delete", () => {
      agent.addEmployee(validEmployee);
      agent.deleteEmployee(1);
      const result = agent.getEmployee(1);
      assert.equal(result.success, false);
    });
  });

  describe("listEmployees", () => {
    it("should list all employees", () => {
      agent.addEmployee(validEmployee);
      agent.addEmployee({ ...validEmployee, email: "a@b.com", name: "Dana Levi", department: "Frontend" });
      const result = agent.listEmployees();
      assert.equal(result.count, 2);
    });

    it("should filter by department", () => {
      agent.addEmployee(validEmployee);
      agent.addEmployee({ ...validEmployee, email: "a@b.com", name: "Dana Levi", department: "Frontend" });
      const result = agent.listEmployees({ department: "Frontend" });
      assert.equal(result.count, 1);
      assert.equal(result.employees[0].name, "Dana Levi");
    });

    it("should filter by status", () => {
      agent.addEmployee(validEmployee);
      agent.addEmployee({ ...validEmployee, email: "a@b.com", status: "on_leave" });
      const result = agent.listEmployees({ status: "active" });
      assert.equal(result.count, 1);
    });

    it("should filter by skill", () => {
      agent.addEmployee(validEmployee);
      agent.addEmployee({ ...validEmployee, email: "a@b.com", skills: ["React"] });
      const result = agent.listEmployees({ skill: "React" });
      assert.equal(result.count, 1);
    });
  });

  describe("searchEmployees", () => {
    it("should find by name", () => {
      agent.addEmployee(validEmployee);
      const result = agent.searchEmployees("yossi");
      assert.equal(result.count, 1);
    });

    it("should find by email", () => {
      agent.addEmployee(validEmployee);
      const result = agent.searchEmployees("company.com");
      assert.equal(result.count, 1);
    });

    it("should return empty for no match", () => {
      agent.addEmployee(validEmployee);
      const result = agent.searchEmployees("zzzzz");
      assert.equal(result.count, 0);
    });
  });

  describe("generateReport", () => {
    it("should generate a report", () => {
      agent.addEmployee(validEmployee);
      agent.addEmployee({ ...validEmployee, email: "a@b.com", salary: 15000 });
      const result = agent.generateReport();
      assert.equal(result.success, true);
      assert.equal(result.report.totalEmployees, 2);
      assert.equal(result.report.salary.total, 40000);
      assert.equal(result.report.salary.average, 20000);
    });
  });

  describe("getSkillMatrix", () => {
    it("should map skills to employees", () => {
      agent.addEmployee(validEmployee);
      const result = agent.getSkillMatrix();
      assert.equal(result.success, true);
      assert.ok(result.skills["Node.js"]);
      assert.equal(result.skills["Node.js"].length, 1);
    });
  });

  describe("history", () => {
    it("should track actions", () => {
      agent.addEmployee(validEmployee);
      agent.updateEmployee(1, { salary: 30000 });
      const history = agent.getHistory();
      assert.equal(history.length, 2);
      assert.equal(history[0].action, "ADD");
      assert.equal(history[1].action, "UPDATE");
    });
  });
});
