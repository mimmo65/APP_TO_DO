const STORAGE_KEY = 'todoTasks';
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const counter = document.getElementById('todo-counter');
const filterButtons = document.querySelectorAll('.filter-button');

let tasks = [];
let selectedFilter = 'all';

function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  try {
    tasks = stored ? JSON.parse(stored) : [];
  } catch {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getVisibleTasks() {
  if (selectedFilter === 'active') {
    return tasks.filter(task => !task.completed);
  }

  if (selectedFilter === 'completed') {
    return tasks.filter(task => task.completed);
  }

  return tasks;
}

function createEmptyMessageItem() {
  const item = document.createElement('li');
  item.className = 'todo-item';
  item.textContent = selectedFilter === 'active'
    ? 'Nessun task attivo. Prova a cambiare filtro.'
    : selectedFilter === 'completed'
      ? 'Nessun task completato. Prova a cambiare filtro.'
      : 'Nessun task. Aggiungine uno per iniziare.';
  return item;
}

function createTaskItem(task) {
  const item = document.createElement('li');
  item.className = `todo-item${task.completed ? ' completed' : ''}`;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));

  const text = document.createElement('p');
  text.className = 'todo-text';
  text.textContent = task.text;

  const actions = document.createElement('div');
  actions.className = 'todo-actions';

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-button';
  deleteButton.textContent = 'Elimina';
  deleteButton.addEventListener('click', () => removeTask(task.id));

  actions.appendChild(deleteButton);
  item.append(checkbox, text, actions);
  return item;
}

function updateCounter() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  counter.textContent = `${total} task totali · ${completed} completate`;
}

function renderTasks() {
  list.innerHTML = '';
  const visibleTasks = getVisibleTasks();
  updateCounter();

  if (visibleTasks.length === 0) {
    list.appendChild(createEmptyMessageItem());
    return;
  }

  visibleTasks.forEach(task => {
    list.appendChild(createTaskItem(task));
  });
}

function addTask(text) {
  tasks.unshift({
    id: Date.now().toString(),
    text: text.trim(),
    completed: false,
  });
  saveTasks();
  renderTasks();
}

function toggleTaskCompletion(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function removeTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function applyFilter(filter) {
  selectedFilter = filter;
  filterButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.filter === filter);
  });
  renderTasks();
}

function isValidTaskText(text) {
  return text.trim().length > 0;
}

function handleFormSubmit(event) {
  event.preventDefault();

  const text = input.value;
  if (!isValidTaskText(text)) {
    input.focus();
    return;
  }

  addTask(text);
  input.value = '';
  input.focus();
}

function initializeEventListeners() {
  filterButtons.forEach(button => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter));
  });

  form.addEventListener('submit', handleFormSubmit);
}

function initializeApp() {
  loadTasks();
  initializeEventListeners();
  renderTasks();
}

initializeApp();
