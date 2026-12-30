const loginView = document.querySelector('#login-view');
const registerView = document.querySelector('#register-view');
const boardView = document.querySelector('#board-view');
const loginForm = document.querySelector('#login-form');
const registerForm = document.querySelector('#register-form');
const taskForm = document.querySelector('#task-form');
const loginError = document.querySelector('#login-error');
const registerError = document.querySelector('#register-error');
const registerSuccess = document.querySelector('#register-success');
const taskError = document.querySelector('#task-error');
const welcome = document.querySelector('#welcome');
const emptyState = document.querySelector('#empty-state');
const taskList = document.querySelector('#task-list');
const logoutButton = document.querySelector('#logout');
const goRegister = document.querySelector('#go-register');
const goLogin = document.querySelector('#go-login');

function showError(element, message) {
  element.hidden = !message;
  element.textContent = message || '';
}

function showSuccess(element, message) {
  element.hidden = !message;
  element.textContent = message || '';
}

function showView(view) {
  loginView.hidden = view !== 'login';
  registerView.hidden = view !== 'register';
  boardView.hidden = view !== 'board';
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

function renderTasks(tasks) {
  taskList.innerHTML = '';
  emptyState.hidden = tasks.length > 0;

  for (const task of tasks) {
    const item = document.createElement('li');
    item.className = `task${task.done ? ' done' : ''}`;
    item.dataset.taskId = String(task.id);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `Concluir ${task.title}`);
    checkbox.addEventListener('change', async () => {
      await api(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ done: checkbox.checked }),
      });
      await loadBoard();
    });

    const text = document.createElement('div');
    const title = document.createElement('strong');
    title.className = 'title';
    title.textContent = task.title;
    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = `${task.priority}${task.urgent ? ' · Urgente' : ''}${task.done ? ' · Concluída' : ''}`;
    text.append(title, meta);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'secondary';
    remove.textContent = 'Excluir';
    remove.setAttribute('aria-label', `Excluir ${task.title}`);
    remove.addEventListener('click', async () => {
      await api(`/api/tasks/${task.id}`, { method: 'DELETE' });
      await loadBoard();
    });

    item.append(checkbox, text, remove);
    taskList.append(item);
  }
}

async function loadBoard() {
  const me = await api('/api/me');
  if (!me.response.ok) {
    if (!registerView.hidden) {
      return;
    }
    showView('login');
    return;
  }

  showView('board');
  welcome.textContent = `Olá, ${me.data.username}`;

  const tasks = await api('/api/tasks');
  renderTasks(tasks.data);
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showError(loginError, '');

  const username = document.querySelector('#username').value.trim();
  const password = document.querySelector('#password').value;

  if (!username || !password) {
    showError(loginError, 'Informe usuário e senha');
    return;
  }

  const { response, data } = await api('/api/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    showError(loginError, data.error || 'Não foi possível entrar');
    return;
  }

  loginForm.reset();
  await loadBoard();
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showError(registerError, '');
  showSuccess(registerSuccess, '');

  const username = document.querySelector('#register-username').value.trim();
  const password = document.querySelector('#register-password').value;
  const confirmPassword = document.querySelector('#register-confirm').value;

  if (!username || !password || !confirmPassword) {
    showError(registerError, 'Preencha usuário, senha e confirmação');
    return;
  }

  if (password !== confirmPassword) {
    showError(registerError, 'Senha e confirmação não conferem');
    return;
  }

  const { response, data } = await api('/api/register', {
    method: 'POST',
    body: JSON.stringify({ username, password, confirmPassword }),
  });

  if (!response.ok) {
    showError(registerError, data.error || 'Não foi possível cadastrar');
    return;
  }

  registerForm.reset();
  showSuccess(registerSuccess, 'Conta criada');
});

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  showError(taskError, '');

  const title = document.querySelector('#title').value.trim();
  const priority = document.querySelector('#priority').value;
  const urgent = document.querySelector('#urgent').checked;

  if (!title) {
    showError(taskError, 'Informe o título da tarefa');
    return;
  }

  const { response, data } = await api('/api/tasks', {
    method: 'POST',
    body: JSON.stringify({ title, priority, urgent }),
  });

  if (!response.ok) {
    showError(taskError, data.error || 'Não foi possível adicionar');
    return;
  }

  taskForm.reset();
  document.querySelector('#priority').value = 'Média';
  await loadBoard();
});

logoutButton.addEventListener('click', async () => {
  await api('/api/logout', { method: 'POST' });
  showView('login');
});

goRegister.addEventListener('click', () => {
  showError(loginError, '');
  showView('register');
});

goLogin.addEventListener('click', () => {
  showError(registerError, '');
  showSuccess(registerSuccess, '');
  showView('login');
});

loadBoard();
