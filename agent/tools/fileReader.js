const fs = require("fs");
const path = require("path");

/**
 * Reads a code file and returns its content with metadata.
 * @param {string} filePath - Path to the file to read
 * @returns {{ content: string, lines: number, language: string, fileName: string }}
 */
function readCodeFile(filePath) {
  const absolutePath = path.resolve(filePath);

  // Security: make sure the path exists and is a file
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`File not found: ${absolutePath}`);
  }

  const stat = fs.statSync(absolutePath);
  if (!stat.isFile()) {
    throw new Error(`Path is not a file: ${absolutePath}`);
  }

  const content = fs.readFileSync(absolutePath, "utf-8");
  const lines = content.split("\n").length;
  const ext = path.extname(filePath).toLowerCase();

  const languageMap = {
    ".js":  "javascript",
    ".ts":  "typescript",
    ".py":  "python",
    ".jsx": "javascript",
    ".tsx": "typescript",
    ".java": "java",
    ".cpp": "cpp",
    ".c":   "c",
    ".go":  "go",
  };

  const language = languageMap[ext] || "unknown";
  const fileName = path.basename(filePath);

  return { content, lines, language, fileName, absolutePath };
}

/**
 * Reads multiple files from a directory (non-recursive, one level deep).
 * @param {string} dirPath - Directory path
 * @param {string[]} extensions - e.g. ['.js', '.py']
 * @returns {Array}
 */
function readFilesFromDirectory(dirPath, extensions = [".js", ".py", ".ts"]) {
  const absoluteDir = path.resolve(dirPath);

  if (!fs.existsSync(absoluteDir)) {
    throw new Error(`Directory not found: ${absoluteDir}`);
  }

  const files = fs.readdirSync(absoluteDir);
  const results = [];

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (extensions.includes(ext)) {
      const fullPath = path.join(absoluteDir, file);
      try {
        results.push(readCodeFile(fullPath));
      } catch (err) {
        console.warn(`Skipping ${file}: ${err.message}`);
      }
    }
  }

  return results;
}

module.exports = { readCodeFile, readFilesFromDirectory };