//1. search code
function searchTasks(keyword) {
  const lowerKeyword = keyword.toLowerCase();
  return tasks.filter(task =>
    task.description.toLowerCase().includes(lowerKeyword)
  );
}
//2. sort
function sortTasks(tasks, sortBy) {
  const sorted = [...tasks]; // don't mutate original
  switch(sortBy) {
    case 'deadline':
      return sorted.sort((a,b) => new Date(a.deadline) - new Date(b.deadline));
    case 'category':
      return sorted.sort((a,b) => a.category.localeCompare(b.category));
    case 'status-done-first':
      return sorted.sort((a,b) => b.done - a.done);
    case 'status-undone-first':
      return sorted.sort((a,b) => a.done - b.done);
    case 'priority':
      const priorityOrder = { High: 3, Medium: 2, Low: 1 };
      return sorted.sort((a,b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
    default:
      return sorted;
  }
}
//3. recurring task

let task =[
  {
  id: 1,
  description: "Pay rent",
  deadline: "2026-05-01",
  category: "Finance",
  priority: "High",
  done: false,
  recurring: "monthly" // null | 'daily' | 'weekly' | 'monthly'
}
]

function completeTask(taskId) {
  const task = tasks.find(t => t.id === taskId);
  task.done = true;

  if (task.recurring) {
    const nextTask = {...task, id: Date.now(), done: false };
    const currentDate = new Date(task.deadline);

    if (task.recurring === 'daily') currentDate.setDate(currentDate.getDate() + 1);
    if (task.recurring === 'weekly') currentDate.setDate(currentDate.getDate() + 7);
    if (task.recurring === 'monthly') currentDate.setMonth(currentDate.getMonth() + 1);

    nextTask.deadline = currentDate.toISOString().split('T')[0];
    tasks.push(nextTask);
  }
  saveTasks();
  renderTasks();
}

//5. Overdue Task Warning
function checkOverdueTasks() {
  const today = new Date().toISOString().split('T')[0];
  tasks.forEach(task => {
    task.isOverdue =!task.done && task.deadline < today;
  });
}

// Call it right after loading tasks
function init() {
  loadTasks();
  checkOverdueTasks();
  renderTasks();
}
init();

// Listen to search input
document.getElementById('searchInput').addEventListener('input', (e) => {
  const filtered = searchTasks(e.target.value);
  renderTasks(filtered); // re-render with filtered list
});
// Simple Todo list with add/delete + localStorage persistence
const input = document.getElementById("todo-input");
const addBtn = document.getElementById("add-btn");
const listEl = document.getElementById("todo-list");
const countEl = document.getElementById("count");
const clearAllBtn = document.getElementById("clear-all");

const STORAGE_KEY = "todo_items_v1";

let todos = loadTodos();
render();

addBtn.addEventListener("click", handleAdd);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleAdd();
});
clearAllBtn.addEventListener("click", () => {
  if (!todos.length) return;
  if (!confirm("Clear all todos?")) return;
  todos = [];
  saveTodos();
  render();
});

function handleAdd() {
  const text = input.value.trim();
  if (!text) return input.focus();
  const item = { 
    id: Date.now().toString(), 
    text, 
    done: false 
  };
  todos.unshift(item);
  input.value = "";
  saveTodos();
  render();
}

function render() {
  listEl.innerHTML = "";
  if (!todos.length) {
    const empty = document.createElement("div");
    empty.style.opacity = "0.7";
    empty.style.padding = "18px 12px";
    empty.textContent = "No tasks yet — add something above.";
    listEl.appendChild(empty);

    clearAllBtn.className = "hide-button";
  } else {
    todos.forEach((todo) => {
      const li = document.createElement("li");

      const left = document.createElement("div");
      left.className = "left";

      const chk = document.createElement("div");
      chk.className = "checkbox";
      chk.tabIndex = 0;
      chk.setAttribute("role", "button");
      chk.setAttribute(
        "aria-label",
        todo.done ? "Mark as not done" : "Mark as done"
      );
      chk.innerHTML = todo.done ? "✓" : "";
      chk.addEventListener("click", () => toggleDone(todo.id));
      // chk.addEventListener("keydown", (e) => {
      //   if (e.key === "Enter" || e.key === " ") toggleDone(todo.id);
      // });

      const span = document.createElement("div");
      span.className = "task" + (todo.done ? " done" : "");
      span.textContent = todo.text;

      left.appendChild(chk);
      left.appendChild(span);

      const del = document.createElement("button");
      del.className = "delete";
      del.textContent = "Delete";
      del.addEventListener("click", () => removeTodo(todo.id));

      li.appendChild(left);
      li.appendChild(del);
      listEl.appendChild(li);

     
      clearAllBtn.classList.remove("hide-button");
    });
  }

  countEl.textContent = todos.length === 1 ? "1 item" : `${todos.length} items`;
}

function toggleDone(id) {
  todos = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  saveTodos();
  render();
}

function removeTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}

function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (e) {
    console.warn("Could not save todos", e);
  }
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn("Could not load todos", e);
    return [];
  }
}
