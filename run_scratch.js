const VirtualMachine = require('scratch-vm');

// This mimics the environment (Stage, etc.)
const vm = new VirtualMachine();

async function runProject(projectJson) {
    // 1. Load the project JSON
    await vm.loadProject(projectJson);

    // 2. Start the runtime
    vm.start();

    // 3. Trigger the Green Flag
    vm.greenFlag();

    // 4. Wait for the execution to finish 
    // (For math loops, we poll until the threads are done)
    return new Promise((resolve) => {
        const checkDone = setInterval(() => {
            if (vm.runtime.threads.length === 0) {
                clearInterval(checkDone);
                
                // 5. Extract the variables from the Stage
                const stage = vm.runtime.getTargetForStage();
                const results = {};
                for (let id in stage.variables) {
                    const v = stage.variables[id];
                    results[v.name] = v.value;
                }
                resolve(results);
            }
        }, 100); 
    });
}

// Example usage: reading from stdin or a file
const fs = require('fs');
const jsonContent = fs.readFileSync('project.json', 'utf8');
const projectData = JSON.parse(jsonContent);

runProject(projectData).then(variables => {
    console.log(JSON.stringify(variables, null, 2));
    process.exit(0);
}).catch(err => {
    console.error('Error running project:', err.message);
    console.error(err.stack);
    process.exit(1);
});
