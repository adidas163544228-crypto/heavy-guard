export const ROLES = [
  "Junior Developer",
  "Mid Developer",
  "Senior Developer",
  "Tech Lead",
  "Team Lead",
  "Project Manager",
  "UI/UX Designer",
  "QA Engineer",
  "DevOps Engineer",
  "CTO",
  "CEO",
];

export const STATUSES = ["active", "on_leave", "terminated", "probation"];

export const SKILLS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Vue",
  "Angular",
  "Node.js",
  "Python",
  "Java",
  "Swift",
  "Kotlin",
  "Flutter",
  "React Native",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Azure",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "GraphQL",
  "REST API",
  "CI/CD",
  "Figma",
  "HTML/CSS",
  "Next.js",
  "Go",
  "Rust",
];

export function validateEmployee(data) {
  const errors = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push("Name must be at least 2 characters");
  }

  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push("Valid email is required");
  }

  if (!data.role || !ROLES.includes(data.role)) {
    errors.push(`Role must be one of: ${ROLES.join(", ")}`);
  }

  if (!data.department) {
    errors.push("Department is required");
  }

  if (data.salary != null && (isNaN(data.salary) || data.salary < 0)) {
    errors.push("Salary must be a positive number");
  }

  if (data.status && !STATUSES.includes(data.status)) {
    errors.push(`Status must be one of: ${STATUSES.join(", ")}`);
  }

  return { valid: errors.length === 0, errors };
}
