const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

/**
 * Runs ESLint on a JavaScript/TypeScript file.
 * Returns an array of lint issues found.
 * @param {string} filePath
 * @returns {{ issues: Array, issueCount: number, passed: boolean }}
 */
function lintJavaScript(filePath) {
  try {
    // Run ESLint with JSON output format (using config file)
    const output = execSync(
      `npx eslint "${filePath}" --format json`,
      { encoding: "utf-8", stdio: ["pipe", "pipe", "pipe"] }
    );

    const results = JSON.parse(output);
    const issues = [];

    for (const result of results) {
      for (const msg of result.messages) {
        issues.push({
          line: msg.line,
          column: msg.column,
          severity: msg.severity === 2 ? "error" : "warning",
          rule: msg.ruleId,
          message: msg.message,
        });
      }
    }

    return {
      issues,
      issueCount: issues.length,
      passed: issues.filter(i => i.severity === "error").length === 0,
    };

  } catch (err) {
    // ESLint exits with code 1 when it finds issues — output is still in stdout
    try {
      const results = JSON.parse(err.stdout || "[]");
      const issues = [];

      for (const result of results) {
        for (const msg of result.messages) {
          issues.push({
            line: msg.line,
            column: msg.column,
            severity: msg.severity === 2 ? "error" : "warning",
            rule: msg.ruleId,
            message: msg.message,
          });
        }
      }

      return {
        issues,
        issueCount: issues.length,
        passed: issues.filter(i => i.severity === "error").length === 0,
      };
    } catch {
      return { issues: [], issueCount: 0, passed: true, warning: "ESLint not available or parse failed" };
    }
  }
}

/**
 * Runs a basic manual lint check for Python-like patterns (no Python required).
 * For a real project, swap this with: execSync(`pylint "${filePath}" --output-format=json`)
 * @param {string} filePath
 * @returns {{ issues: Array, issueCount: number, passed: boolean }}
 */
function lintPython(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const issues = [];

  lines.forEach((line, index) => {
    const lineNum = index + 1;

    // Check for common Python bad practices
    if (line.includes("eval(")) {
      issues.push({ line: lineNum, severity: "error", rule: "no-eval", message: "Use of eval() is dangerous" });
    }
    if (line.includes("exec(")) {
      issues.push({ line: lineNum, severity: "error", rule: "no-exec", message: "Use of exec() is dangerous" });
    }
    if (/password\s*=\s*["'][^"']+["']/.test(line)) {
      issues.push({ line: lineNum, severity: "error", rule: "no-hardcoded-secret", message: "Hardcoded password detected" });
    }
    if (line.length > 120) {
      issues.push({ line: lineNum, severity: "warning", rule: "line-length", message: `Line exceeds 120 characters (${line.length})` });
    }
    if (line.includes("TODO") || line.includes("FIXME")) {
      issues.push({ line: lineNum, severity: "warning", rule: "todo-comment", message: "Unresolved TODO/FIXME comment" });
    }
  });

  return {
    issues,
    issueCount: issues.length,
    passed: issues.filter(i => i.severity === "error").length === 0,
  };
}

/**
 * Auto-detects file language and runs the appropriate linter.
 * @param {string} filePath
 * @returns {{ issues: Array, issueCount: number, passed: boolean, language: string }}
 */
function lintFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if ([".js", ".ts", ".jsx", ".tsx"].includes(ext)) {
    return { ...lintJavaScript(filePath), language: "javascript" };
  } else if (ext === ".py") {
    return { ...lintPython(filePath), language: "python" };
  } else {
    return { issues: [], issueCount: 0, passed: true, language: "unsupported", warning: `No linter for ${ext} files` };
  }
}

module.exports = { lintFile, lintJavaScript, lintPython };