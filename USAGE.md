# CodeSense Usage Guide

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure API key:**
   ```bash
   # Copy the example file
   cp .env.example .env
   
   # Edit .env and add your Anthropic API key
   ANTHROPIC_API_KEY=your_actual_api_key_here
   MODEL=claude-3-5-sonnet-20241022
   MAX_TOKENS=2000
   ```

3. **Run the agent:**
   ```bash
   node agent/index.js path/to/your/file.js
   ```

## Testing

**Test linting functionality (no API key required):**
```bash
node test_linting.js
```

**Test full AI review (requires API key):**
```bash
node agent/index.js test_issues.js
```

## What CodeSense Does

1. **Static Analysis:** Runs ESLint to catch common issues
2. **AI Review:** Uses Claude AI to analyze code for:
   - Bugs and logical errors
   - Security vulnerabilities
   - Code complexity
   - Best practices
3. **Structured Output:** Returns JSON with:
   - Summary
   - Bugs found
   - Security issues
   - Style violations
   - Suggestions
   - Quality score (0-100)

## Example Output

```json
{
  "summary": "Code review completed with 8 linting issues found",
  "bugs": [],
  "security_issues": [],
  "style_violations": [
    "Missing semicolon on line 6",
    "Unused variable 'x' on line 14"
  ],
  "suggestions": [
    "Fix undefined variable 'unused_var' on line 3",
    "Remove unused function 'testFunction'"
  ],
  "score": 65,
  "lint": {
    "issueCount": 8,
    "passed": false,
    "issues": [...]
  }
}
```

## File Support

- **JavaScript:** `.js`, `.jsx`, `.ts`, `.tsx`
- **Python:** `.py`
- **Other languages:** Basic file reading, limited linting

## Troubleshooting

**API Key Issues:**
- Ensure your Anthropic API key is valid
- Check that the key is set in `.env` file
- Verify the key has sufficient credits

**Model Deprecation:**
- The agent automatically uses `claude-3-5-sonnet-20241022`
- You can override by setting `MODEL` in `.env`

**ESLint Issues:**
- The agent includes its own ESLint configuration
- No additional setup required
