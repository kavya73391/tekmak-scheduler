document.addEventListener('DOMContentLoaded', function() {
    const assignTaskForm = document.getElementById('assign-task-form');
    const machineSelect = document.getElementById('machine');
    const taskSelect = document.getElementById('task');
    const showHistoryBtn = document.getElementById('show-history-btn');
    const historyModal = document.getElementById('historyModal');
    const historyTableBody = document.querySelector('#history-table tbody');
    const suggestBtn = document.getElementById('suggest-task-btn');
    const suggestionResult = document.getElementById('suggestion-result');
    const weekAssignmentTable = document.getElementById('week-assignment-table');
    const printPdfBtn = document.getElementById('print-pdf-btn');

    // Helper: get all day names from table header
    function getDayNames() {
        return ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    }

    // Assign task to table, supporting only current week (no overflow)
    function assignTaskToTable(machine, task, hours, startWeek) {
        const row = weekAssignmentTable.querySelector(`tr[data-machine="${machine}"]`);
        if (!row) return;
        const dayNames = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        let hrsLeft = parseInt(hours);
        let assigned = false;
        for (let i = 0; i < dayNames.length && hrsLeft > 0; i++) {
            const cell = row.querySelector(`td[data-day="${dayNames[i]}"]`);
            let cellHours = cell.dataset.hours ? parseInt(cell.dataset.hours) : 0;
            let cellTasks = cell.dataset.tasks ? JSON.parse(cell.dataset.tasks) : [];
            let assignable = Math.min(20 - cellHours, hrsLeft);
            if (assignable > 0) {
                cellHours += assignable;
                cellTasks.push({task, hours: assignable});
                cell.dataset.hours = cellHours;
                cell.dataset.tasks = JSON.stringify(cellTasks);
                const dateLabel = cell.querySelector('.cell-date') ? cell.querySelector('.cell-date').outerHTML : '';
                cell.innerHTML = dateLabel +
                    cellTasks.map((t, idx) =>
                        `<div>
                            ${t.task} <span class="badge bg-success">${t.hours} hrs</span>
                            <button class="btn btn-sm btn-danger ms-2 clear-task-btn" data-task-idx="${idx}" style="font-size:0.7em;padding:1px 6px;">Clear</button>
                        </div>`
                    ).join('') +
                    `<div class="progress mt-1">
                        <div class="progress-bar bg-info" role="progressbar" style="width: ${cellHours/20*100}%;">
                            ${cellHours}/20 hrs
                        </div>
                    </div>`;
                cell.classList.add('assigned-cell');
                hrsLeft -= assignable;
                assigned = true;
            }
        }
        if (response.unassigned > 0) {
    alert(response.unassigned + " hrs were moved to the next week automatically.");
}
        if (assigned) attachClearButtons();
    }

    // Helper: clear a task from a cell
    function attachClearButtons() {
        document.querySelectorAll('.clear-task-btn').forEach(btn => {
            btn.onclick = function(e) {
                const cell = btn.closest('td');
                let cellTasks = cell.dataset.tasks ? JSON.parse(cell.dataset.tasks) : [];
                const idx = parseInt(btn.dataset.taskIdx);
                cellTasks.splice(idx, 1);
                let cellHours = cellTasks.reduce((sum, t) => sum + parseInt(t.hours), 0);
                cell.dataset.tasks = JSON.stringify(cellTasks);
                cell.dataset.hours = cellHours;
                // Re-render cell
                const dateLabel = cell.querySelector('.cell-date') ? cell.querySelector('.cell-date').outerHTML : '';
                cell.innerHTML = dateLabel +
                    cellTasks.map((t, i) =>
                        `<div>
                            ${t.task} <span class="badge bg-success">${t.hours} hrs</span>
                            <button class="btn btn-sm btn-danger ms-2 clear-task-btn" data-task-idx="${i}" style="font-size:0.7em;padding:1px 6px;">Clear</button>
                        </div>`
                    ).join('') +
                    (cellTasks.length > 0 ? `<div class="progress mt-1">
                        <div class="progress-bar bg-info" role="progressbar" style="width: ${cellHours/20*100}%;">
                            ${cellHours}/20 hrs
                        </div>
                    </div>` : '');
                if (cellTasks.length === 0) cell.classList.remove('assigned-cell');
                attachClearButtons();
            };
        });
    }

    // Load tasks for selected machine
    if (machineSelect && taskSelect) {
        machineSelect.addEventListener('change', function() {
            const machine = machineSelect.value;
            taskSelect.innerHTML = '<option value="">-- Select Task --</option>';
            if (!machine) return;
            fetch(`/static/tasks/${machine}.json`)
                .then(res => res.json())
                .then(tasks => {
                    tasks.forEach(task => {
                        if (task !== "Clear All") {
                            const opt = document.createElement('option');
                            opt.value = task;
                            opt.textContent = task;
                            taskSelect.appendChild(opt);
                        }
                    });
                });
        });
    }

    // Assign task and fill week table
    if (assignTaskForm) {
        assignTaskForm.addEventListener('submit', function(event) {
            event.preventDefault();
            const formData = new FormData(assignTaskForm);
            const machine = formData.get('machine');
            const task = formData.get('task');
            const hours = formData.get('hours');
            const week = document.getElementById('week-' + machine).value || 1;
            fetch('/assign_task', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({task, hours, machine, week})
            })
            .then(response => response.json())
            .then(data => {
                alert(data.status);
                assignTaskToTable(machine, task, hours, week);
                assignTaskForm.reset();
            });
        });
    }

    // Suggest Task (AI)
    if (suggestBtn) {
        suggestBtn.addEventListener('click', function() {
            fetch('/suggest_task', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({prompt: "Suggest a task for a machine in a manufacturing scheduler."})
            })
            .then(res => res.json())
            .then(data => {
                suggestionResult.innerText = data.suggestion;
            });
        });
    }

    // Login/Profile widget logic
    const loginForm = document.getElementById('login-form');
    const profileInfo = document.getElementById('profile-info');
    const profileEmail = document.getElementById('profile-email');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // For demo: just show profile, no real auth
            const email = document.getElementById('email').value;
            loginForm.style.display = 'none';
            profileInfo.style.display = 'block';
            profileEmail.textContent = email;
        });
    }
    // History modal via widget
    const historyLink = document.getElementById('history-link');
    if (historyLink) {
        historyLink.addEventListener('click', function(e) {
            e.preventDefault();
            fetch('/history', {headers: {'Accept': 'application/json'}})
                .then(res => res.json())
                .then(data => {
                    const historyTableBody = document.querySelector('#history-table tbody');
                    historyTableBody.innerHTML = '';
                    data.history.forEach(record => {
                        const row = document.createElement('tr');
                        row.innerHTML = `
                            <td>${record.week}</td>
                            <td>${record.machine}</td>
                            <td>${record.task}</td>
                            <td>${Array.isArray(record.days_assigned) ? record.days_assigned.join(', ') : record.days_assigned}</td>
                            <td>${record.timestamp}</td>
                        `;
                        historyTableBody.appendChild(row);
                    });
                    new bootstrap.Modal(document.getElementById('historyModal')).show();
                });
        });
    }
    // Search bar logic
    const searchBtn = document.getElementById('search-week-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const week = document.getElementById('search-week').value;
            fetch('/history', {headers: {'Accept': 'application/json'}})
                .then(res => res.json())
                .then(data => {
                    const historyTableBody = document.querySelector('#history-table tbody');
                    historyTableBody.innerHTML = '';
                    data.history.filter(record => record.week == week).forEach(record => {
                        const row = document.createElement('tr');
                        row.innerHTML = `
                            <td>${record.week}</td>
                            <td>${record.machine}</td>
                            <td>${record.task}</td>
                            <td>${Array.isArray(record.days_assigned) ? record.days_assigned.join(', ') : record.days_assigned}</td>
                            <td>${record.timestamp}</td>
                        `;
                        historyTableBody.appendChild(row);
                    });
                    new bootstrap.Modal(document.getElementById('historyModal')).show();
                });
        });
    }

    // Print as PDF
    if (printPdfBtn) {
        printPdfBtn.addEventListener('click', function() {
            window.print();
        });
    }
});
// Show history modal (latest first, with delete)
document.getElementById('history-link').onclick = function(e) {
    e.preventDefault();
    fetch('/history', {headers: {'Accept': 'application/json'}})
        .then(res => res.json())
        .then(data => {
            const historyTableBody = document.querySelector('#history-table tbody');
            historyTableBody.innerHTML = '';
            // Show latest first
            data.history.slice().reverse().forEach((record, idx) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${record.week}</td>
                    <td>${record.machine}</td>
                    <td>${record.task}</td>
                    <td>${Array.isArray(record.days_assigned) ? record.days_assigned.join(', ') : record.days_assigned}</td>
                    <td>${record.timestamp}</td>
                    <td><button class="btn btn-sm btn-danger delete-history-btn" data-index="${data.history.length - 1 - idx}">Delete</button></td>
                `;
                historyTableBody.appendChild(row);
            });
            new bootstrap.Modal(document.getElementById('historyModal')).show();

            // Attach delete handlers
            document.querySelectorAll('.delete-history-btn').forEach(btn => {
                btn.onclick = function() {
                    const index = btn.getAttribute('data-index');
                    fetch(`/delete_task/${index}`, {method: 'DELETE'})
                        .then(() => btn.closest('tr').remove());
                };
            });
        });
};document.getElementById('search-week').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        const week = parseInt(this.value);
        if (!week || week < 1 || week > 52) {
            alert('Please enter a valid week number (1-52).');
            return;
        }
        window.location.href = '/scheduler/' + week;
    }
});