const Blockly = require('blockly');
const {javascriptGenerator} = require('blockly/javascript');
const fs = require('fs');

try {
    // Read the Blockly JSON workspace
    const workspaceJson = JSON.parse(fs.readFileSync('blockly_workspace.json', 'utf8'));

    // Create a headless workspace
    const workspace = new Blockly.Workspace();

    // Load the blocks from JSON
    Blockly.serialization.workspaces.load(workspaceJson, workspace);

    // Generate JavaScript code
    const generatedCode = javascriptGenerator.workspaceToCode(workspace);

    // Mock browser globals that Blockly-generated code might use
    global.window = global;
    global.document = {};

    // Execute the generated code and capture variables
    const wrappedCode = `
        (function() {
            ${generatedCode}
            // Return all variables that might have been set
            const vars = {};
            if (typeof sum !== 'undefined') vars.sum = sum;
            if (typeof result !== 'undefined') vars.result = result;
            if (typeof answer !== 'undefined') vars.answer = answer;
            if (typeof total !== 'undefined') vars.total = total;
            return vars;
        })()
    `;

    const results = eval(wrappedCode);

    // Output results as JSON
    console.log(JSON.stringify(results, null, 2));
    process.exit(0);
} catch (err) {
    console.error('Error:', err.message);
    console.error(err.stack);
    process.exit(1);
}
