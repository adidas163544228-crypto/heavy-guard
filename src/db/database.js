import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { dirname } from "path";

const DEFAULT_DATA = {
  employees: [],
  departments: [
    "Frontend",
    "Backend",
    "Mobile",
    "DevOps",
    "QA",
    "UI/UX Design",
    "Project Management",
  ],
  nextId: 1,
};

export class Database {
  constructor(filePath = "data/employees.json") {
    this.filePath = filePath;
    this._ensureFile();
  }

  _ensureFile() {
    const dir = dirname(this.filePath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, JSON.stringify(DEFAULT_DATA, null, 2));
    }
  }

  _read() {
    const raw = readFileSync(this.filePath, "utf-8");
    return JSON.parse(raw);
  }

  _write(data) {
    writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  getAll() {
    return this._read().employees;
  }

  getById(id) {
    return this._read().employees.find((e) => e.id === id) || null;
  }

  getDepartments() {
    return this._read().departments;
  }

  insert(employee) {
    const data = this._read();
    const newEmployee = {
      id: data.nextId,
      ...employee,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.employees.push(newEmployee);
    data.nextId++;
    this._write(data);
    return newEmployee;
  }

  update(id, fields) {
    const data = this._read();
    const index = data.employees.findIndex((e) => e.id === id);
    if (index === -1) return null;
    data.employees[index] = {
      ...data.employees[index],
      ...fields,
      id,
      updatedAt: new Date().toISOString(),
    };
    this._write(data);
    return data.employees[index];
  }

  delete(id) {
    const data = this._read();
    const index = data.employees.findIndex((e) => e.id === id);
    if (index === -1) return false;
    data.employees.splice(index, 1);
    this._write(data);
    return true;
  }

  query(filterFn) {
    return this._read().employees.filter(filterFn);
  }
}
