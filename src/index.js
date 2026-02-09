#!/usr/bin/env node

import { EmployeeAgent } from "./agent/employee-agent.js";
import { createRL, ask, askNumber, showMenu, pickFromList, pickMultipleFromList } from "./cli/prompts.js";
import { formatEmployee, formatTable, formatReport, formatSkillMatrix } from "./cli/formatters.js";

const agent = new EmployeeAgent();
const rl = createRL();

function printResult(result) {
  if (!result.success) {
    console.log("\n  ❌ Error:");
    result.errors.forEach((e) => console.log(`     - ${e}`));
    return;
  }
}

async function addEmployeeFlow() {
  console.log("\n  ── Add New Employee ──\n");

  const name = await ask(rl, "  Full Name: ");
  const email = await ask(rl, "  Email: ");
  const role = await pickFromList(rl, EmployeeAgent.getRoles(), "role");
  if (!role) return console.log("  Cancelled.");

  const departments = agent.getDepartments();
  const department = await pickFromList(rl, departments, "department");
  if (!department) return console.log("  Cancelled.");

  const salary = await askNumber(rl, "  Monthly Salary (₪): ");
  const phone = await ask(rl, "  Phone (optional): ");
  const startDate = await ask(rl, "  Start Date (YYYY-MM-DD, or empty for today): ");
  const skills = await pickMultipleFromList(rl, EmployeeAgent.getSkillsList(), "skills");
  const notes = await ask(rl, "  Notes (optional): ");

  const result = agent.addEmployee({
    name,
    email,
    role,
    department,
    salary: salary || 0,
    phone,
    startDate: startDate || undefined,
    skills,
    notes,
  });

  printResult(result);
  if (result.success) {
    console.log(`\n  ✅ Employee added successfully!`);
    console.log(formatEmployee(result.employee));
  }
}

async function viewEmployeeFlow() {
  const id = await askNumber(rl, "  Enter Employee ID: ");
  if (!id) return console.log("  Invalid ID.");

  const result = agent.getEmployee(id);
  printResult(result);
  if (result.success) {
    console.log(formatEmployee(result.employee));
  }
}

async function listEmployeesFlow() {
  showMenu("Filter By", [
    ["1", "All Employees"],
    ["2", "By Department"],
    ["3", "By Role"],
    ["4", "By Status"],
    ["5", "By Skill"],
  ]);

  const choice = await ask(rl, "  Select filter: ");
  let filters = {};

  switch (choice) {
    case "2": {
      const dept = await pickFromList(rl, agent.getDepartments(), "department");
      if (dept) filters.department = dept;
      break;
    }
    case "3": {
      const role = await pickFromList(rl, EmployeeAgent.getRoles(), "role");
      if (role) filters.role = role;
      break;
    }
    case "4": {
      const status = await pickFromList(rl, EmployeeAgent.getStatuses(), "status");
      if (status) filters.status = status;
      break;
    }
    case "5": {
      const skill = await pickFromList(rl, EmployeeAgent.getSkillsList(), "skill");
      if (skill) filters.skill = skill;
      break;
    }
  }

  const result = agent.listEmployees(filters);
  console.log(`\n  Found ${result.count} employee(s):`);
  console.log(formatTable(result.employees));
}

async function updateEmployeeFlow() {
  const id = await askNumber(rl, "  Enter Employee ID to update: ");
  if (!id) return console.log("  Invalid ID.");

  const current = agent.getEmployee(id);
  if (!current.success) return printResult(current);

  console.log(formatEmployee(current.employee));

  showMenu("Update Field", [
    ["1", "Name"],
    ["2", "Email"],
    ["3", "Role"],
    ["4", "Department"],
    ["5", "Salary"],
    ["6", "Phone"],
    ["7", "Skills"],
    ["8", "Status"],
    ["9", "Notes"],
  ]);

  const choice = await ask(rl, "  Select field: ");
  let fields = {};

  switch (choice) {
    case "1":
      fields.name = await ask(rl, "  New Name: ");
      break;
    case "2":
      fields.email = await ask(rl, "  New Email: ");
      break;
    case "3":
      fields.role = await pickFromList(rl, EmployeeAgent.getRoles(), "role");
      break;
    case "4":
      fields.department = await pickFromList(rl, agent.getDepartments(), "department");
      break;
    case "5":
      fields.salary = await askNumber(rl, "  New Salary (₪): ");
      break;
    case "6":
      fields.phone = await ask(rl, "  New Phone: ");
      break;
    case "7":
      fields.skills = await pickMultipleFromList(rl, EmployeeAgent.getSkillsList(), "skills");
      break;
    case "8":
      fields.status = await pickFromList(rl, EmployeeAgent.getStatuses(), "status");
      break;
    case "9":
      fields.notes = await ask(rl, "  New Notes: ");
      break;
    default:
      return console.log("  Invalid choice.");
  }

  const result = agent.updateEmployee(id, fields);
  printResult(result);
  if (result.success) {
    console.log(`\n  ✅ Employee updated!`);
    console.log(formatEmployee(result.employee));
  }
}

async function terminateEmployeeFlow() {
  const id = await askNumber(rl, "  Enter Employee ID to terminate: ");
  if (!id) return console.log("  Invalid ID.");

  const current = agent.getEmployee(id);
  if (!current.success) return printResult(current);

  console.log(formatEmployee(current.employee));
  const confirm = await ask(rl, "  Are you sure? (yes/no): ");

  if (confirm.toLowerCase() === "yes") {
    const result = agent.removeEmployee(id);
    printResult(result);
    if (result.success) console.log("  ✅ Employee terminated.");
  } else {
    console.log("  Cancelled.");
  }
}

async function searchFlow() {
  const query = await ask(rl, "  Search (name/email/role/department): ");
  if (!query) return;

  const result = agent.searchEmployees(query);
  console.log(`\n  Found ${result.count} result(s):`);
  console.log(formatTable(result.employees));
}

async function reportFlow() {
  const result = agent.generateReport();
  if (result.success) {
    console.log(formatReport(result.report));
  }
}

async function skillMatrixFlow() {
  const result = agent.getSkillMatrix();
  if (result.success) {
    console.log(formatSkillMatrix(result.skills));
  }
}

async function historyFlow() {
  const history = agent.getHistory();
  if (history.length === 0) {
    console.log("\n  No actions in this session.");
    return;
  }
  console.log("\n  ── Action History ──\n");
  history.forEach((h) => {
    console.log(`  [${h.timestamp}] ${h.action}: ${h.details}`);
  });
}

async function main() {
  console.log("");
  console.log("  ╔═══════════════════════════════════════════════════╗");
  console.log("  ║                                                   ║");
  console.log("  ║     🏢  Employee Management Agent                 ║");
  console.log("  ║     Web & App Development Company                 ║");
  console.log("  ║                                                   ║");
  console.log("  ╚═══════════════════════════════════════════════════╝");

  while (true) {
    showMenu("Main Menu", [
      ["1", "Add Employee"],
      ["2", "View Employee"],
      ["3", "List Employees"],
      ["4", "Update Employee"],
      ["5", "Terminate Employee"],
      ["6", "Search"],
      ["7", "Report"],
      ["8", "Skill Matrix"],
      ["9", "Action History"],
      ["0", "Exit"],
    ]);

    const choice = await ask(rl, "  Choose option: ");

    switch (choice) {
      case "1": await addEmployeeFlow(); break;
      case "2": await viewEmployeeFlow(); break;
      case "3": await listEmployeesFlow(); break;
      case "4": await updateEmployeeFlow(); break;
      case "5": await terminateEmployeeFlow(); break;
      case "6": await searchFlow(); break;
      case "7": await reportFlow(); break;
      case "8": await skillMatrixFlow(); break;
      case "9": await historyFlow(); break;
      case "0":
        console.log("\n  👋 Goodbye!\n");
        rl.close();
        process.exit(0);
      default:
        console.log("  Invalid option.");
    }
  }
}

main().catch(console.error);
