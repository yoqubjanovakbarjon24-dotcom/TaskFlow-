
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let editingId = null;

let taskList = document.getElementById("taskList");
let taskModal = document.getElementById("taskModal");
let taskForm = document.getElementById("taskForm");

let taskName = document.getElementById("taskName");
let taskDescription = document.getElementById("taskDescription");
let taskCategory = document.getElementById("taskCategory");
let taskPriority = document.getElementById("taskPriority");
let taskDate = document.getElementById("taskDate");

let searchInput = document.getElementById("searchInput");
let categoryFilter = document.getElementById("categoryFilter");
let priorityFilter = document.getElementById("priorityFilter");
let statusFilter = document.getElementById("statusFilter");

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function openModal() {
    taskModal.classList.add("show");
}

function closeModal() {
    taskModal.classList.remove("show");
    taskForm.reset();
    editingId = null;
    document.getElementById("modalTitle").textContent = "Create New Task";
}

document.getElementById("openForm").addEventListener("click", function() {
    openModal();
});

document.getElementById("closeForm").addEventListener("click", function() {
    closeModal();
});

taskModal.addEventListener("click", function(event) {
    if (event.target === taskModal) {
        closeModal();
    }
});

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    let name = taskName.value.trim();

    if (name === "") {
        alert("Please enter a task name!");
        return;
    }

    if (editingId !== null) {
        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id === editingId) {
                tasks[i].name = name;
                tasks[i].description = taskDescription.value;
                tasks[i].category = taskCategory.value;
                tasks[i].priority = taskPriority.value;
                tasks[i].date = taskDate.value;
            }
        }
    } else {
        let newTask = {
            id: Date.now(),
            name: name,
            description: taskDescription.value,
            category: taskCategory.value,
            priority: taskPriority.value,
            date: taskDate.value,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();
    closeModal();
});

function renderTasks() {
    taskList.innerHTML = "";

    let search = searchInput.value.toLowerCase();

    let filteredTasks = [];

    for (let i = 0; i < tasks.length; i++) {
        let task = tasks[i];

        let matchSearch = task.name.toLowerCase().includes(search);

        let matchCategory = categoryFilter.value === "All" ||
            task.category === categoryFilter.value;

        let matchPriority = priorityFilter.value === "All" ||
            task.priority === priorityFilter.value;

        let matchStatus = statusFilter.value === "All" ||
            (statusFilter.value === "Completed" && task.completed) ||
            (statusFilter.value === "Pending" && !task.completed);

        if (matchSearch && matchCategory && matchPriority && matchStatus) {
            filteredTasks.push(task);
        }
    }

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks found</h3>
                <p>Try adding a task or changing your filters.</p>
            </div>
        `;
    }

    for (let i = 0; i < filteredTasks.length; i++) {
        let task = filteredTasks[i];

        let taskElement = document.createElement("div");

        taskElement.className = "task-item";

        if (task.completed) {
            taskElement.classList.add("completed-task");
        }

        let priorityClass = "priority-low";

        if (task.priority === "High") {
            priorityClass = "priority-high";
        } else if (task.priority === "Medium") {
            priorityClass = "priority-medium";
        }

        taskElement.innerHTML = `
            <div class="task-left">
                <input
                    type="checkbox"
                    class="task-check"
                    data-id="${task.id}"
                    ${task.completed ? "checked" : ""}
                >

                <div class="task-details">
                    <h3>${escapeHTML(task.name)}</h3>
                    <p>${escapeHTML(task.description || "No description")}</p>

                    <div class="task-meta">
                        <span class="task-tag">${escapeHTML(task.category)}</span>
                        <span class="task-tag ${priorityClass}">
                            ${escapeHTML(task.priority)}
                        </span>
                        <span class="task-tag">
                            ${escapeHTML(task.date || "No deadline")}
                        </span>
                    </div>
                </div>
            </div>

            <div class="task-actions">
                <button class="edit-btn" data-id="${task.id}">
                    Edit
                </button>

                <button class="delete-btn" data-id="${task.id}">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(taskElement);
    }

    updateStatistics();
}

taskList.addEventListener("click", function(event) {
    let id = Number(event.target.dataset.id);

    if (event.target.classList.contains("delete-btn")) {
        let answer = confirm("Are you sure you want to delete this task?");

        if (answer) {
            tasks = tasks.filter(function(task) {
                return task.id !== id;
            });

            saveTasks();
            renderTasks();
        }
    }

    if (event.target.classList.contains("edit-btn")) {
        editTask(id);
    }
});

taskList.addEventListener("change", function(event) {
    if (event.target.classList.contains("task-check")) {
        let id = Number(event.target.dataset.id);

        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id === id) {
                tasks[i].completed = event.target.checked;
            }
        }

        saveTasks();
        renderTasks();
    }
});

function editTask(id) {
    let task = tasks.find(function(item) {
        return item.id === id;
    });

    if (task) {
        editingId = id;

        taskName.value = task.name;
        taskDescription.value = task.description;
        taskCategory.value = task.category;
        taskPriority.value = task.priority;
        taskDate.value = task.date;

        document.getElementById("modalTitle").textContent = "Edit Task";

        openModal();
    }
}

function updateStatistics() {
    let total = tasks.length;
    let completed = 0;
    let pending = 0;
    let high = 0;
    let medium = 0;
    let low = 0;
    let today = 0;

    let currentDate = new Date().toISOString().split("T")[0];

    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].completed) {
            completed++;
        } else {
            pending++;
        }

        if (tasks[i].priority === "High") {
            high++;
        } else if (tasks[i].priority === "Medium") {
            medium++;
        } else if (tasks[i].priority === "Low") {
            low++;
        }

        if (tasks[i].date === currentDate) {
            today++;
        }
    }

    let percentage = 0;

    if (total > 0) {
        percentage = Math.round((completed / total) * 100);
    }

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("progressNumber").textContent = percentage + "%";

    document.getElementById("progressBar").style.width = percentage + "%";

    document.getElementById("todayTasks").textContent = today;
    document.getElementById("overviewCompleted").textContent = completed;

    document.getElementById("highCount").textContent = high;
    document.getElementById("mediumCount").textContent = medium;
    document.getElementById("lowCount").textContent = low;

    document.getElementById("completedBottom").textContent = completed;
}

searchInput.addEventListener("input", renderTasks);
categoryFilter.addEventListener("change", renderTasks);
priorityFilter.addEventListener("change", renderTasks);
statusFilter.addEventListener("change", renderTasks);

function showDate() {
    let date = new Date();

    let options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    };

    document.getElementById("currentDate").textContent =
        date.toLocaleDateString("en-US", options);
}

showDate();
renderTasks();