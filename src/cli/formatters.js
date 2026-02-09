const STATUS_ICONS = {
  active: "[✓]",
  on_leave: "[◎]",
  terminated: "[✗]",
  probation: "[…]",
};

export function formatEmployee(emp) {
  const status = STATUS_ICONS[emp.status] || emp.status;
  const lines = [
    `┌─────────────────────────────────────────────────┐`,
    `│  ${status} ${emp.name} (ID: ${emp.id})`,
    `│  Email:      ${emp.email}`,
    `│  Role:       ${emp.role}`,
    `│  Department: ${emp.department}`,
    `│  Status:     ${emp.status}`,
    `│  Salary:     ₪${emp.salary?.toLocaleString() || "N/A"}`,
    `│  Phone:      ${emp.phone || "N/A"}`,
    `│  Skills:     ${emp.skills?.join(", ") || "None"}`,
    `│  Start Date: ${emp.startDate || "N/A"}`,
    `│  Notes:      ${emp.notes || "—"}`,
    `└─────────────────────────────────────────────────┘`,
  ];
  return lines.join("\n");
}

export function formatEmployeeRow(emp) {
  const status = STATUS_ICONS[emp.status] || emp.status;
  const name = emp.name.padEnd(22);
  const role = emp.role.padEnd(20);
  const dept = emp.department.padEnd(18);
  return `  ${String(emp.id).padStart(3)}  ${status} ${name} ${role} ${dept} ₪${emp.salary?.toLocaleString() || "0"}`;
}

export function formatTable(employees) {
  if (employees.length === 0) return "  No employees found.";

  const header = `  ${"ID".padStart(3)}       ${"Name".padEnd(22)} ${"Role".padEnd(20)} ${"Department".padEnd(18)} Salary`;
  const separator = "  " + "─".repeat(95);

  const rows = employees.map(formatEmployeeRow);
  return [separator, header, separator, ...rows, separator].join("\n");
}

export function formatReport(report) {
  const lines = [
    "",
    "═══════════════════════════════════════════════════",
    "            📊  EMPLOYEE REPORT",
    "═══════════════════════════════════════════════════",
    "",
    `  Total Employees:  ${report.totalEmployees}`,
    `  Active Employees: ${report.activeEmployees}`,
    "",
    "  ── By Department ──",
  ];

  for (const [dept, count] of Object.entries(report.byDepartment)) {
    lines.push(`    ${dept.padEnd(22)} ${count}`);
  }

  lines.push("", "  ── By Role ──");
  for (const [role, count] of Object.entries(report.byRole)) {
    lines.push(`    ${role.padEnd(22)} ${count}`);
  }

  lines.push("", "  ── By Status ──");
  for (const [status, count] of Object.entries(report.byStatus)) {
    lines.push(`    ${status.padEnd(22)} ${count}`);
  }

  lines.push(
    "",
    "  ── Salary Overview ──",
    `    Total:   ₪${report.salary.total.toLocaleString()}`,
    `    Average: ₪${report.salary.average.toLocaleString()}`,
    `    Min:     ₪${report.salary.min.toLocaleString()}`,
    `    Max:     ₪${report.salary.max.toLocaleString()}`,
    "",
    "═══════════════════════════════════════════════════",
    ""
  );

  return lines.join("\n");
}

export function formatSkillMatrix(skills) {
  const lines = [
    "",
    "═══════════════════════════════════════════════════",
    "            🛠  SKILL MATRIX",
    "═══════════════════════════════════════════════════",
    "",
  ];

  const sorted = Object.entries(skills).sort((a, b) => b[1].length - a[1].length);

  for (const [skill, people] of sorted) {
    lines.push(`  ${skill} (${people.length}):`);
    for (const p of people) {
      lines.push(`    - ${p.name} (${p.role})`);
    }
    lines.push("");
  }

  lines.push("═══════════════════════════════════════════════════", "");
  return lines.join("\n");
}
