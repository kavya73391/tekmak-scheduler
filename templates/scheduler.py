import os
import json

def assign_task(hours, week):
    # Stub implementation: returns empty list or dummy days
    # Replace with your actual assignment logic as needed
    days_needed = (hours + 19) // 20
    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    return days[:days_needed]

def save_task_history(record):
    if not os.path.exists('./data/history.json'):
        history = []
    else:
        with open('./data/history.json') as f:
            history = json.load(f)
    history.append(record)
    with open('./data/history.json', 'w') as f:
        json.dump(history, f, indent=2)

def load_task_history():
    if not os.path.exists('./data/history.json'):
        return []
    with open('./data/history.json') as f:
        return json.load(f)