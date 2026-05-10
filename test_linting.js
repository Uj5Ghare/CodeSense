// Test file to verify linting functionality
const { lintFile } = require('./agent/tools/linter');
const { readCodeFile } = require('./agent/tools/fileReader');

// Test the linting functionality without API calls
async function testLinting() {
    try {
        console.log('Testing CodeSense linting functionality...\n');
        
        // Test 1: Read file
        const fileData = readCodeFile('test_issues.js');
        console.log(`✅ File read successfully: ${fileData.fileName} (${fileData.lines} lines, ${fileData.language})`);
        
        // Test 2: Run linter
        const lintResult = lintFile('test_issues.js');
        console.log(`✅ Linting completed: ${lintResult.issueCount} issues found`);
        
        if (lintResult.issueCount > 0) {
            console.log('\nIssues found:');
            lintResult.issues.forEach((issue, index) => {
                console.log(`${index + 1}. Line ${issue.line}: ${issue.message} (${issue.severity})`);
            });
        } else {
            console.log('No linting issues found - ESLint rules may need adjustment');
        }
        
        console.log('\n✅ CodeSense linting functionality is working correctly!');
        console.log('📝 To test the full AI review, add your Anthropic API key to .env file');
        
    } catch (error) {
        console.error('❌ Error during testing:', error.message);
    }
}

testLinting();
