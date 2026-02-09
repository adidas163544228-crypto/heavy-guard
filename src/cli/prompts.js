import * as readline from "readline";

export function createRL() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

export function ask(rl, question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });
}

export function askNumber(rl, question) {
  return new Promise(async (resolve) => {
    const answer = await ask(rl, question);
    const num = parseInt(answer, 10);
    resolve(isNaN(num) ? null : num);
  });
}

export function showMenu(title, options) {
  console.log("");
  console.log(`  ╔═══════════════════════════════════════╗`);
  console.log(`  ║  ${title.padEnd(36)} ║`);
  console.log(`  ╠═══════════════════════════════════════╣`);
  for (const [key, label] of options) {
    console.log(`  ║  ${key}. ${label.padEnd(33)} ║`);
  }
  console.log(`  ╚═══════════════════════════════════════╝`);
  console.log("");
}

export function pickFromList(rl, items, label) {
  return new Promise(async (resolve) => {
    console.log(`\n  Available ${label}:`);
    items.forEach((item, i) => console.log(`    ${i + 1}. ${item}`));
    const num = await askNumber(rl, `  Select ${label} (number): `);
    if (num && num >= 1 && num <= items.length) {
      resolve(items[num - 1]);
    } else {
      resolve(null);
    }
  });
}

export function pickMultipleFromList(rl, items, label) {
  return new Promise(async (resolve) => {
    console.log(`\n  Available ${label}:`);
    items.forEach((item, i) => console.log(`    ${i + 1}. ${item}`));
    const answer = await ask(
      rl,
      `  Select ${label} (comma-separated numbers, or empty to skip): `
    );
    if (!answer) return resolve([]);

    const indices = answer.split(",").map((s) => parseInt(s.trim(), 10));
    const selected = indices
      .filter((n) => n >= 1 && n <= items.length)
      .map((n) => items[n - 1]);
    resolve(selected);
  });
}
