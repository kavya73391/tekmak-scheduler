# Tekmak Scheduler

## Overview
The Tekmak Scheduler is a web application designed to manage daily tasks over a one-week period, allowing for efficient task assignment based on a 120-hour work week. The application provides a user-friendly interface for scheduling tasks, viewing task history, and exporting schedules as PDF reports.

## Features
- **Task Assignment**: Assign tasks to machines based on available hours.
- **Task History**: View and manage the history of assigned tasks.
- **Yearly Calendar**: Display a yearly calendar for 2025 to select weeks for scheduling.
- **PDF Export**: Export task schedules as PDF files.
- **OpenAI Integration**: Utilize OpenAI API for task suggestions and enhancements.

## Project Structure
```
tekmak-scheduler
├── app.py                     # Main entry point of the Flask application
├── requirements.txt           # Project dependencies
├── README.md                  # Project documentation
├── .env                       # Environment variables (e.g., OpenAI API key)
├── data                       # Directory for data files
│   ├── tasks_data.json       # Predefined tasks
│   └── history.json          # Task assignment history
├── exports                    # Directory for exported files (PDFs)
├── src                        # Source code directory
│   ├── utils                  # Utility functions
│   │   ├── scheduler.py       # Task assignment logic
│   │   └── openai_api.py      # OpenAI API interaction
│   └── db                    # Database operations
│       └── database.py       # Database connection and operations
├── templates                  # HTML templates
│   ├── index.html            # Landing page
│   ├── scheduler.html        # Scheduler interface
│   └── history.html          # Task history view
├── static                     # Static files (CSS, JS)
│   ├── css                   # Stylesheets
│   │   └── style.css         # Application styles
│   └── js                    # JavaScript files
│       └── main.js           # Client-side logic
└── migrations                 # Database migrations
```

## Setup Instructions
1. **Clone the Repository**: 
   ```
   git clone <repository-url>
   cd tekmak-scheduler
   ```

2. **Create a Virtual Environment**:
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```

3. **Install Dependencies**:
   ```
   pip install -r requirements.txt
   ```

4. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add your OpenAI API key and database connection details.

5. **Run the Application**:
   ```
   python app.py
   ```

6. **Access the Application**: Open your web browser and go to `http://127.0.0.1:5000`.

## Usage
- Navigate to the landing page to view the yearly calendar for 2025.
- Select a week to view the scheduler interface and assign tasks.
- View the history of assigned tasks and manage them as needed.
- Export schedules as PDF files for record-keeping.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.