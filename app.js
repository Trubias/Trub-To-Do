const taskInput    = document.getElementById('taskInput');
const addBtn       = document.getElementById('addBtn');
const taskList     = document.getElementById('taskList');
const archiveList  = document.getElementById('archiveList');
const archiveEmpty = document.getElementById('archiveEmpty');

const tabs  = document.querySelectorAll('.tab-btn');
const views = document.querySelectorAll('.view');

// Data
let tasks   = JSON.parse(localStorage.getItem('tasks'))   || [];
let archive = JSON.parse(localStorage.getItem('archive')) || [];

// Migrate old string tasks to objects
tasks = tasks.map(item =>
  typeof item === 'string' ? { text: item, completed: false } : item
);

function saveData() {
  localStorage.setItem('tasks',   JSON.stringify(tasks));
  localStorage.setItem('archive', JSON.stringify(archive));
}

function renderTasks() {
  taskList.innerHTML = '';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = task.completed ? 'completed' : '';

    li.innerHTML = `
      <label class="task-label">
        <input type="checkbox"
               class="task-checkbox"
               data-index="${index}"
               ${task.completed ? 'checked' : ''}>
        <span>${task.text}</span>
      </label>
      ${!task.completed ? `<button class="btn-delete" data-index="${index}">Delete</button>` : ''}
    `;

    taskList.appendChild(li);
  });
}

function renderArchive() {
  archiveList.innerHTML = '';
  archiveEmpty.style.display = archive.length === 0 ? 'block' : 'none';

  archive.forEach((item, index) => {
    const text = typeof item === 'string' ? item : (item.text || '');
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${text}</span>
      <button class="btn-restore" data-index="${index}">Restore</button>
    `;
    archiveList.appendChild(li);
  });
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({ text, completed: false });
  saveData();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
}

// Events
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') addTask();
});

document.addEventListener('click', e => {
  // Toggle completed
  if (e.target.classList.contains('task-checkbox')) {
    const index = +e.target.dataset.index;
    tasks[index].completed = e.target.checked;
    saveData();
    renderTasks();
  }

  // Delete → archive (only if button exists)
  if (e.target.classList.contains('btn-delete')) {
    const index = +e.target.dataset.index;
    const removed = tasks.splice(index, 1)[0];
    archive.push(removed.text);
    saveData();
    renderTasks();
    renderArchive();
  }

  // Restore
  if (e.target.classList.contains('btn-restore')) {
    const index = +e.target.dataset.index;
    const text = archive.splice(index, 1)[0];
    tasks.push({ text, completed: false });
    saveData();
    renderTasks();
    renderArchive();
  }
});

// Tabs
tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    tabs.forEach(b => b.classList.remove('active'));
    views.forEach(v => v.classList.remove('active'));

    btn.classList.add('active');
    document.getElementById(btn.dataset.view + '-view').classList.add('active');
  });
});

// Initial render
renderTasks();
renderArchive();