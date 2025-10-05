import os
import json

def assign_task(hours, week):
    # Assigns hours to days, moving to next week if needed
    assignments = []
    day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    current_week = week
    hrs_left = int(hours)

    while hrs_left > 0:
        for day in day_names:
            if hrs_left <= 0:
                break
            assign = min(20, hrs_left)  # max 20 hrs per day
            assignments.append({
                "week": current_week,
                "day": day,
                "hours": assign
            })
            hrs_left -= assign

        # If hours still remain after Saturday → move to next week
        if hrs_left > 0:
            current_week += 1   # go to next week and continue

    return assignments
