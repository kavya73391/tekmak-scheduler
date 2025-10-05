from flask import Flask, render_template, request, jsonify, send_file, redirect, url_for, session
import json, os, datetime
from src.utils.scheduler import assign_task
import pdfkit
from dotenv import load_dotenv
from functools import wraps
from pymongo import MongoClient
from bson import ObjectId
from datetime import timedelta

load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "supersecretkey")

# -------------------- MongoDB Setup --------------------
mongo_client = MongoClient(os.getenv("MONGO_URI", "mongodb://localhost:27017/"))
db = mongo_client["tekmak_scheduler"]
users_col = db["users"]      # <-- Users collection for login
history_col = db["history"]  # <-- Task history collection

# -------------------- Login Protection --------------------
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if "user_email" not in session:
            return redirect(url_for("login"))
        return f(*args, **kwargs)
    return decorated_function

# -------------------- Routes --------------------

@app.route("/")
def index():
    if "user_email" in session:
        return redirect(url_for("scheduler_view", week=1))
    return redirect(url_for("login"))

# -------------------- LOGIN --------------------
@app.route('/login', methods=['GET', 'POST'])
def login():
    error = None
    email = ''

    if 'user_email' in session:
        return redirect(url_for('scheduler_view', week=1))

    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')

        if not email or not password:
            error = "Please enter both email and password."
            return render_template('login.html', error=error, email=email)

        user = users_col.find_one({"email": email})

        if user:
            if user['password'] == password:
                session['user_email'] = email
                return redirect(url_for('scheduler_view', week=1))
            else:
                error = "Invalid password. Please try again."
        else:
            # Register new user automatically
            users_col.insert_one({"email": email, "password": password})
            session['user_email'] = email
            return redirect(url_for('scheduler_view', week=1))

    return render_template('login.html', error=error, email=email)

@app.route('/logout')
@login_required
def logout():
    session.clear()
    return redirect(url_for('login'))

# -------------------- SCHEDULER --------------------
@app.route("/scheduler/<int:week>")
@login_required
def scheduler_view(week):
    year = datetime.datetime.now().year
    monday = datetime.datetime.strptime(f'{year}-W{week}-1', "%Y-W%W-%w")
    week_days = [(monday + timedelta(days=i)).strftime("%A - %Y-%m-%d") for i in range(6)]
    machines = ["VTC1","VTC2","VTC3","VTC4","HTC1","HTC2","VMC1","VMC2","VMC3","HMC1","HMC2","HMC3"]
    return render_template("scheduler.html", week=week, days=week_days, machines=machines)

@app.route("/assign_task", methods=["POST"])
@login_required
def assign_task_route():
    data = request.json
    machine = data['machine']
    task = data['task']
    hours = int(data['hours'])
    week = int(data['week'])

    assignments = assign_task(hours, week)  # your existing assignment logic

    for assign in assignments:
        record = {
            "week": assign["week"],
            "machine": machine,
            "task": task,
            "hours": assign["hours"],
            "days_assigned": [assign["day"]],
            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        history_col.insert_one(record)

    return jsonify({"status": "success", "assignments": assignments})

# -------------------- HISTORY --------------------
@app.route("/history")
@login_required
def history_page():
    history_records = list(history_col.find({}).sort("timestamp", -1))
    for r in history_records:
        r["_id"] = str(r["_id"])
    return render_template("history.html", history=history_records)

@app.route("/api/history")
@login_required
def api_history():
    records = list(history_col.find({}).sort("timestamp", -1))
    for r in records:
        r["_id"] = str(r["_id"])
    return jsonify(records)

@app.route("/clear_history", methods=["POST"])
@login_required
def clear_history():
    history_col.delete_many({})
    return jsonify({"status": "success"})

# -------------------- WEEK DATES --------------------
@app.route("/get_week_dates/<int:week>")
@login_required
def get_week_dates(week):
    year = datetime.datetime.now().year
    monday = datetime.datetime.strptime(f'{year}-W{week}-1', "%Y-W%W-%w")
    dates = [(monday + timedelta(days=i)).strftime("%Y-%m-%d") for i in range(6)]
    return jsonify({"week": week, "dates": dates})

# -------------------- DOWNLOAD PDF --------------------
@app.route("/download_pdf/<int:week>")
@login_required
def download_pdf(week):
    records = list(history_col.find({"week": week}))
    for r in records:
        r["_id"] = str(r["_id"])
    html = render_template("pdf_template.html", history=records)
    pdf_file = f"scheduler_week_{week}.pdf"
    pdfkit.from_string(html, pdf_file)
    return send_file(pdf_file, as_attachment=True)

# -------------------- STATIC MACHINE TASKS --------------------
@app.route('/static/tasks/<machine>.json')
@login_required
def get_machine_tasks(machine):
    with open('./data/machines_tasks.json') as f:
        all_tasks = json.load(f)
    return jsonify(all_tasks.get(machine, []))

# -------------------- MAIN --------------------
if __name__ == "__main__":
    app.run(debug=True)
