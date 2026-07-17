// Get DOM elements
const taskInput = document.getElementById("task-text");
const dateInput = document.getElementById("datetime-local");
const addBtn = document.getElementById("btn");
const todoTable = document.querySelector("table");
const noDataDiv = document.querySelector(".no-data");

// Initialize tasks from localStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Add event listener to add button
addBtn.addEventListener("click", addTask);

// Load tasks on page load
window.addEventListener("load", () => {
  renderTasks();
  setupCRUDButtonListeners();
});

// Add a new task
function addTask() {
  const description = taskInput.value.trim();
  const dateTime = dateInput.value;

  if (!description || !dateTime) {
    alert("Please fill in all fields");
    return;
  }

  const task = {
    id: Date.now(),
    description,
    dateTime: formatDate(dateTime),
    status: "pending",
  };

  tasks.push(task);
  saveTasks();
  renderTasks();
  clearInputs();
  setupCRUDButtonListeners();
}

// Format date from datetime-local to readable format
function formatDate(dateTimeString) {
  const date = new Date(dateTimeString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "pm" : "am";
  const displayHours = hours % 12 || 12;

  return `${day}/${month}/${year} ${displayHours}:${minutes}${ampm}`;
}

// Render tasks to the table
function renderTasks() {
  // Remove all rows except header
  const rows = todoTable.querySelectorAll("tr");
  rows.forEach((row, index) => {
    if (index > 0) {
      row.remove();
    }
  });

  if (tasks.length === 0) {
    noDataDiv.style.display = "block";
    return;
  }

  noDataDiv.style.display = "none";

  tasks.forEach((task) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${task.description}</td>
      <td>${task.dateTime}</td>
      <td>${task.status}</td>
      <td>
        <button class="crud-icon" data-id="${task.id}">...</button>
        <div class="crud-btns" data-id="${task.id}" style="display: none;">
          <button class="edit-btn" data-id="${task.id}">Edit</button>
          <button class="delete-btn" data-id="${task.id}">Delete</button>
          <button class="status-btn" data-id="${task.id}">Change status</button>
        </div>
      </td>
    `;
    todoTable.appendChild(row);
  });
}

// Setup CRUD button listeners
function setupCRUDButtonListeners() {
  // Toggle CRUD menu
  const crudIcons = document.querySelectorAll(".crud-icon");
  crudIcons.forEach((icon) => {
    icon.addEventListener("click", function (e) {
      e.stopPropagation();
      const crudMenu = document.querySelector(
        `.crud-btns[data-id="${this.dataset.id}"]`,
      );
      const isVisible = crudMenu.style.display === "block";
      // Hide all menus
      document.querySelectorAll(".crud-btns").forEach((menu) => {
        menu.style.display = "none";
      });
      // Toggle current menu
      crudMenu.style.display = isVisible ? "none" : "block";
    });
  });

  // Edit button
  const editBtns = document.querySelectorAll(".edit-btn");
  editBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      editTask(this.dataset.id);
    });
  });

  // Delete button
  const deleteBtns = document.querySelectorAll(".delete-btn");
  deleteBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      deleteTask(this.dataset.id);
    });
  });

  // Change status button
  const statusBtns = document.querySelectorAll(".status-btn");
  statusBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      changeStatus(this.dataset.id);
    });
  });

  // Close menu when clicking outside
  document.addEventListener("click", function (e) {
    if (!e.target.classList.contains("crud-icon")) {
      document.querySelectorAll(".crud-btns").forEach((menu) => {
        menu.style.display = "none";
      });
    }
  });
}

// Edit a task
function editTask(taskId) {
  const task = tasks.find((t) => t.id == taskId);
  if (!task) return;

  const newDescription = prompt("Edit task:", task.description);
  if (newDescription !== null && newDescription.trim() !== "") {
    task.description = newDescription.trim();
    saveTasks();
    renderTasks();
    setupCRUDButtonListeners();
  }
}

// Delete a task
function deleteTask(taskId) {
  if (confirm("Are you sure you want to delete this task?")) {
    tasks = tasks.filter((t) => t.id != taskId);
    saveTasks();
    renderTasks();
    setupCRUDButtonListeners();
  }
}

// Change task status
function changeStatus(taskId) {
  const task = tasks.find((t) => t.id == taskId);
  if (!task) return;

  task.status = task.status === "pending" ? "completed" : "pending";
  saveTasks();
  renderTasks();
  setupCRUDButtonListeners();
}

// Clear input fields
function clearInputs() {
  taskInput.value = "";
  dateInput.value = "";
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
