// Test file with obvious linting issues

unused_var = "This should cause an error";  // no-undef error

function testFunction() {
    console.log("Missing semicolon")  // semi warning
    
    var unused = "unused variable";  // no-unused-vars warning
    
    return true
}

// Missing semicolon at end
const x = 5
