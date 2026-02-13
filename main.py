import os
from anthropic import Anthropic
import subprocess
import json

client = Anthropic(
    api_key=os.environ.get("UI_CODING_LLM"),
)

task = """ 
    Compute the sum of the function y = 3x^2 + 4 for all values 1 -> 100
"""

def llm_output(task):

    ui_code_instructions = """ 
        Your job is to use scratch json code to create software. You can find the correct json at https://github.com/scratchfoundation/scratch-vm/tree/develop 
        and other online sources. Please return the json and nothing else. 
        """    
    message = client.messages.create(
        max_tokens=8192,
        messages=[
            {
                "role": "user",
                "content": f"{ui_code_instructions} + {task}",
            }
        ],
        model="claude-sonnet-4-5-20250929",
    )
    return message.content[0].text

def verify_scratch_json(scratch_json_string):
    scratch_json_string = scratch_json_string.strip()
    if scratch_json_string.startswith('```json'):
        scratch_json_string = scratch_json_string[7:]
    if scratch_json_string.startswith('```'):
        scratch_json_string = scratch_json_string[3:]
    if scratch_json_string.endswith('```'):
        scratch_json_string = scratch_json_string[:-3]  #
    scratch_json_string = scratch_json_string.strip()

    # Parse and ensure projectVersion is set
    project_data = json.loads(scratch_json_string)
    if 'projectVersion' not in project_data:
        project_data['projectVersion'] = 3

    with open('project.json', 'w') as f:
        json.dump(project_data, f, indent=2)

    result = subprocess.run(['node', 'run_scratch.js'], capture_output=True, text=True)

    if result.returncode != 0:
        print(f"Error running Node.js script:")
        print(f"stdout: {result.stdout}")
        print(f"stderr: {result.stderr}")
        raise RuntimeError(f"Node.js script failed with exit code {result.returncode}")

    if not result.stdout.strip():
        raise ValueError("Node.js script returned empty output")

    final_vars = json.loads(result.stdout)
    return final_vars

if __name__ == '__main__':
    scratch_json = llm_output(task)
    results = verify_scratch_json(scratch_json)
    print(f"The calculated sum is: {results.get('sum')}")
