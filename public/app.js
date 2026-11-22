const state = {
  token: localStorage.getItem('authToken') || '',
};

const el = {
  tokenInput: document.getElementById('token-input'),
  saveToken: document.getElementById('save-token'),
  authorInfo: document.getElementById('author-info'),
  runIdInput: document.getElementById('run-id'),
  loadTasks: document.getElementById('load-tasks'),
  newTitle: document.getElementById('new-title'),
  addTask: document.getElementById('add-task'),
  errorBox: document.getElementById('error-box'),
  taskList: document.getElementById('task-list'),
};

el.tokenInput.value = state.token;

function showError(message) {
  el.errorBox.textContent = message || '';
}

async function apiFetch(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${state.token}`,
    },
  });
  if (!res.ok) {
    let message = String(res.status);
    try {
      const data = await res.json();
      if (data.error) message = data.error;
    } catch (_) {
      // response had no JSON body
    }
    throw new Error(message);
  }
  if (res.status === 204) return null;
  return res.json();
}

async function loadAuthor() {
  try {
    const author = await apiFetch('/api/author/');
    el.authorInfo.textContent = `${author.fullName} (${author.login})`;
    showError('');
  } catch (err) {
    el.authorInfo.textContent = '';
    showError(`Не удалось получить автора: ${err.message}`);
  }
}

function renderTasks(tasks) {
  el.taskList.innerHTML = '';
  for (const task of tasks) {
    const li = document.createElement('li');
    li.className = 'task' + (task.done ? ' done' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => toggleDone(task.id, checkbox.checked));

    const title = document.createElement('span');
    title.textContent = task.title;
    title.className = 'task-title';
    title.addEventListener('click', () => renameTask(task.id, task.title));

    const del = document.createElement('button');
    del.textContent = 'Удалить';
    del.addEventListener('click', () => removeTask(task.id));

    li.append(checkbox, title, del);
    el.taskList.appendChild(li);
  }
}

async function loadTasks() {
  const runId = el.runIdInput.value.trim();
  try {
    const tasks = await apiFetch(`/api/tasks/?runId=${encodeURIComponent(runId)}`);
    renderTasks(tasks);
    showError('');
  } catch (err) {
    showError(`Не удалось загрузить дела: ${err.message}`);
  }
}

async function createTask() {
  const title = el.newTitle.value.trim();
  const runId = el.runIdInput.value.trim();
  if (!title) return;
  try {
    await apiFetch('/api/tasks/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, runId }),
    });
    el.newTitle.value = '';
    await loadTasks();
  } catch (err) {
    showError(`Не удалось добавить дело: ${err.message}`);
  }
}

async function toggleDone(id, done) {
  try {
    await apiFetch(`/api/tasks/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done }),
    });
    await loadTasks();
  } catch (err) {
    showError(`Не удалось изменить дело: ${err.message}`);
  }
}

async function renameTask(id, currentTitle) {
  const title = window.prompt('Новое название', currentTitle);
  if (title === null || title.trim() === currentTitle) return;
  try {
    await apiFetch(`/api/tasks/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title.trim() }),
    });
    await loadTasks();
  } catch (err) {
    showError(`Не удалось переименовать: ${err.message}`);
  }
}

async function removeTask(id) {
  try {
    await apiFetch(`/api/tasks/${id}/`, { method: 'DELETE' });
    await loadTasks();
  } catch (err) {
    showError(`Не удалось удалить: ${err.message}`);
  }
}

el.saveToken.addEventListener('click', () => {
  state.token = el.tokenInput.value.trim();
  localStorage.setItem('authToken', state.token);
  loadAuthor();
});

el.loadTasks.addEventListener('click', loadTasks);
el.addTask.addEventListener('click', createTask);

if (state.token) {
  loadAuthor();
}
