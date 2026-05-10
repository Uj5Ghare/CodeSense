const Anthropic = require("@anthropic-ai/sdk");
require("dotenv").config();

const { SYSTEM_PROMPT } = require("./prompts/systemPrompt");
const { readCodeFile } = require("./tools/fileReader");
const { lintFile } = require("./tools/linter");

// Initialize AI client based on provider
let client;
const provider = process.env.AI_PROVIDER || "anthropic";

if (provider === "anthropic") {
  client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
} else if (provider === "openai") {
  const OpenAI = require("openai");
  client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
} else if (provider === "groq") {
  // Groq uses OpenAI-compatible API
  const OpenAI = require("openai");
  client = new OpenAI({ 
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
  });
} else if (provider === "mock") {
  client = null; // Mock mode - no API calls
}

/**
 * Generates a realistic mock review for testing without API calls
 */
function generateMockReview(fileName, language, lines, lintResult, content) {
  const issues = [];
  const suggestions = [];
  const securityIssues = [];
  const bugs = [];
  const styleViolations = [];

  // Analyze content for common issues
  if (content.includes('eval(')) {
    securityIssues.push({
      line: content.split('\n').findIndex(line => line.includes('eval(')) + 1,
      issue: "Use of eval() function",
      severity: "high",
      description: "eval() can execute arbitrary code and is a security risk"
    });
  }

  if (content.includes('password') || content.includes('api_key') || content.includes('secret')) {
    securityIssues.push({
      line: content.split('\n').findIndex(line => 
        line.includes('password') || line.includes('api_key') || line.includes('secret')
      ) + 1,
      issue: "Potential hardcoded secret",
      severity: "high", 
      description: "Hardcoded credentials or secrets detected"
    });
  }

  if (content.includes('TODO') || content.includes('FIXME')) {
    suggestions.push({
      line: content.split('\n').findIndex(line => line.includes('TODO') || line.includes('FIXME')) + 1,
      suggestion: "Resolve TODO/FIXME comments",
      description: "Complete unfinished work marked in comments"
    });
  }

  // Add lint issues to style violations
  lintResult.issues.forEach(issue => {
    styleViolations.push({
      line: issue.line,
      issue: issue.message,
      severity: issue.severity,
      description: `ESLint: ${issue.message}`
    });
  });

  // Calculate score based on issues found
  let score = 100;
  score -= securityIssues.length * 15;
  score -= bugs.length * 10;
  score -= styleViolations.filter(v => v.severity === 'error').length * 5;
  score -= styleViolations.filter(v => v.severity === 'warning').length * 2;
  score = Math.max(0, Math.min(100, score));

  return {
    summary: `Mock review completed for ${fileName}. Found ${securityIssues.length} security issues, ${bugs.length} bugs, and ${styleViolations.length} style violations.`,
    bugs,
    security_issues: securityIssues,
    style_violations: styleViolations,
    suggestions,
    score,
    provider: "mock"
  };
}

/**
 * Reviews a code file using static linting + AI analysis.
 * @param {string} filePath - Path to the file to review
 * @returns {Promise<object>} - Structured review result as JSON
 */
async function reviewCode(filePath) {
  // Step 1: Read the file safely with metadata
  const { content, lines, language, fileName } = readCodeFile(filePath);

  // Step 2: Run static linting before calling Claude
  const lintResult = lintFile(filePath);

  console.log(`\n📂 Reviewing: ${fileName} (${language}, ${lines} lines)`);
  console.log(`🔍 Static lint found ${lintResult.issueCount} issue(s) before AI review...\n`);

  // Step 3: Send enriched context to AI provider
  let result;
  
  if (provider === "mock") {
    // Mock mode - generate realistic-looking review without API call
    result = generateMockReview(fileName, language, lines, lintResult, content);
  } else if (provider === "anthropic") {
    const response = await client.messages.create({
      model: process.env.MODEL || "claude-3-5-sonnet-20241022",
      max_tokens: parseInt(process.env.MAX_TOKENS) || 2000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `
File: ${fileName} (${language}, ${lines} lines)

Static lint pre-scan found ${lintResult.issueCount} issue(s):
${JSON.stringify(lintResult.issues, null, 2)}

Now perform a full review of the code below:
\`\`\`${language}
${content}
\`\`\`
          `.trim()
        }
      ]
    });
    result = JSON.parse(response.content[0].text);
  } else if (provider === "openai") {
    const response = await client.chat.completions.create({
      model: process.env.MODEL || "gpt-4",
      max_tokens: parseInt(process.env.MAX_TOKENS) || 2000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `
File: ${fileName} (${language}, ${lines} lines)

Static lint pre-scan found ${lintResult.issueCount} issue(s):
${JSON.stringify(lintResult.issues, null, 2)}

Now perform a full review of the code below:
\`\`\`${language}
${content}
\`\`\`
          `.trim()
        }
      ]
    });
    result = JSON.parse(response.choices[0].message.content);
  } else if (provider === "groq") {
    const response = await client.chat.completions.create({
      model: process.env.MODEL || "llama-3.1-8b-instant",
      max_tokens: parseInt(process.env.MAX_TOKENS) || 2000,
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT + "\n\nIMPORTANT: Respond with ONLY valid JSON. No markdown formatting, no code blocks, no explanations outside the JSON."
        },
        {
          role: "user",
          content: `
File: ${fileName} (${language}, ${lines} lines)

Static lint pre-scan found ${lintResult.issueCount} issue(s):
${JSON.stringify(lintResult.issues, null, 2)}

Now perform a full review of the code below:
\`\`\`${language}
${content}
\`\`\`

Respond with ONLY valid JSON in this format:
{
  "summary": "...",
  "bugs": [...],
  "security_issues": [...],
  "style_violations": [...],
  "suggestions": [...],
  "score": <0-100>
}
          `.trim()
        }
      ]
    });
    
    let responseContent = response.choices[0].message.content;
    
    // Clean up the response - remove markdown code blocks if present
    responseContent = responseContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    // Try to parse JSON
    try {
      result = JSON.parse(responseContent);
    } catch (parseError) {
      console.error("Failed to parse JSON response:", responseContent);
      console.error("Parse error:", parseError.message);
      throw new Error("Invalid JSON response from Groq API");
    }
  }

  // Step 5: Attach lint metadata to the final result
  result.lint = {
    issueCount: lintResult.issueCount,
    passed: lintResult.passed,
    issues: lintResult.issues,
  };

  return result;
}

// CLI usage: node agent/index.js path/to/myFile.js
const filePath = process.argv[2];

if (filePath) {
  reviewCode(filePath)
    .then(result => {
      console.log("✅ Review Complete:\n");
      console.log(JSON.stringify(result, null, 2));
    })
    .catch(err => {
      console.error("❌ Error during review:", err.message);
      process.exit(1);
    });
}

module.exports = { reviewCode };