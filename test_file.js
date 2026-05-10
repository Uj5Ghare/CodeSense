// Test file with various issues for CodeSense to detect

function calculateTotal(items) {
    let total = 0;
    for (let i = 0; i < items.length; i++) {
        total += items[i].price;
    }
    return total;
}

// Security issue: hardcoded password
const apiKey = "sk-1234567890abcdef";

// Bug: unused variable
const unusedVar = "This variable is never used";

// Style issue: missing semicolon
function greetUser(name) {
    console.log("Hello, " + name)
}

// Potential security issue: eval usage
function evaluateExpression(expr) {
    return eval(expr);
}

// TODO: Fix this function later
function processData(data) {
    // FIXME: This is a temporary implementation
    return data.map(item => item.value);
}

module.exports = {
    calculateTotal,
    greetUser,
    evaluateExpression,
    processData
};
