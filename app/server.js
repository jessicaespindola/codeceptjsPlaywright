import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const DEMO_USER = 'demo';
const DEMO_PASSWORD = 'demo';
const SESSION_COOKIE = 'quadro_session';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const store = {
  nextId: 1,
  sessions: new Map(),
  users: new Map(),
  tasks: [],
};

function resetStore() {
  store.nextId = 1;
  store.sessions.clear();
  store.users.clear();
  store.tasks = [];
}

function findUser(username) {
  if (username === DEMO_USER) {
    return { username: DEMO_USER, password: DEMO_PASSWORD };
  }
  return store.users.get(username) || null;
}

function publicTask(task) {
  return {
    id: task.id,
    title: task.title,
    priority: task.priority,
    urgent: task.urgent,
    done: task.done,
  };
}

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

function parseCookies(header = '') {
  return Object.fromEntries(
    header
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf('=');
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      }),
  );
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

function getToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7);
  }
  return parseCookies(req.headers.cookie)[SESSION_COOKIE] || '';
}

function getSession(req) {
  const token = getToken(req);
  return token ? store.sessions.get(token) : null;
}

function requireSession(req, res) {
  const session = getSession(req);
  if (!session) {
    json(res, 401, { error: 'Não autenticado' });
    return null;
  }
  return session;
}

async function serveStatic(req, res, pathname) {
  const relative = pathname === '/' ? '/index.html' : pathname;
  const safePath = normalize(relative).replace(/^(\.\.[/\\])+/, '');
  const filePath = join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const content = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
    res.end(content);
  } catch {
    if (!extname(pathname)) {
      const fallback = await readFile(join(PUBLIC_DIR, 'index.html'));
      res.writeHead(200, { 'Content-Type': MIME['.html'] });
      res.end(fallback);
      return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Não encontrado');
  }
}

async function handleApi(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/health') {
    json(res, 200, { ok: true });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/reset') {
    resetStore();
    json(res, 200, { ok: true });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/register') {
    const body = await readBody(req);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const confirmPassword = String(body.confirmPassword || '');

    if (!username || !password || !confirmPassword) {
      json(res, 400, { error: 'Preencha usuário, senha e confirmação' });
      return;
    }

    if (password !== confirmPassword) {
      json(res, 400, { error: 'Senha e confirmação não conferem' });
      return;
    }

    if (findUser(username)) {
      json(res, 409, { error: 'Usuário já existe' });
      return;
    }

    store.users.set(username, { username, password });
    json(res, 201, { username });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/login') {
    const body = await readBody(req);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    if (!username || !password) {
      json(res, 400, { error: 'Informe usuário e senha' });
      return;
    }

    const account = findUser(username);
    if (!account || account.password !== password) {
      json(res, 401, { error: 'Usuário ou senha inválidos' });
      return;
    }

    const token = `token-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    store.sessions.set(token, { username });
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax`,
    });
    res.end(JSON.stringify({ token, username }));
    return;
  }

  if (req.method === 'POST' && pathname === '/api/logout') {
    const token = getToken(req);
    if (token) {
      store.sessions.delete(token);
    }
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': `${SESSION_COOKIE}=; Path=/; Max-Age=0`,
    });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === 'GET' && pathname === '/api/me') {
    const session = requireSession(req, res);
    if (!session) return;
    json(res, 200, { username: session.username });
    return;
  }

  if (req.method === 'GET' && pathname === '/api/tasks') {
    const session = requireSession(req, res);
    if (!session) return;
    json(
      res,
      200,
      store.tasks.filter((task) => task.username === session.username).map(publicTask),
    );
    return;
  }

  if (req.method === 'POST' && pathname === '/api/tasks') {
    const session = requireSession(req, res);
    if (!session) return;
    const body = await readBody(req);
    const title = String(body.title || '').trim();
    if (!title) {
      json(res, 400, { error: 'Informe o título da tarefa' });
      return;
    }

    const task = {
      id: store.nextId++,
      username: session.username,
      title,
      priority: ['Baixa', 'Média', 'Alta'].includes(body.priority) ? body.priority : 'Média',
      urgent: Boolean(body.urgent),
      done: false,
    };
    store.tasks.push(task);
    json(res, 201, publicTask(task));
    return;
  }

  const userMatch = pathname.match(/^\/api\/users\/([^/]+)$/);
  if (userMatch && req.method === 'DELETE') {
    const username = decodeURIComponent(userMatch[1]);
    if (username === DEMO_USER || !store.users.has(username)) {
      json(res, 404, { error: 'Usuário não encontrado' });
      return;
    }

    store.users.delete(username);
    store.tasks = store.tasks.filter((task) => task.username !== username);
    for (const [token, session] of store.sessions.entries()) {
      if (session.username === username) {
        store.sessions.delete(token);
      }
    }
    json(res, 200, { ok: true });
    return;
  }

  const taskMatch = pathname.match(/^\/api\/tasks\/(\d+)$/);
  if (taskMatch) {
    const session = requireSession(req, res);
    if (!session) return;
    const id = Number(taskMatch[1]);
    const task = store.tasks.find((item) => item.id === id && item.username === session.username);
    if (!task) {
      json(res, 404, { error: 'Tarefa não encontrada' });
      return;
    }

    if (req.method === 'PATCH') {
      const body = await readBody(req);
      if (typeof body.done === 'boolean') {
        task.done = body.done;
      }
      json(res, 200, publicTask(task));
      return;
    }

    if (req.method === 'DELETE') {
      store.tasks = store.tasks.filter((item) => item.id !== id);
      json(res, 200, { ok: true });
      return;
    }
  }

  json(res, 404, { error: 'Rota não encontrada' });
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url.pathname);
      return;
    }
    await serveStatic(req, res, url.pathname);
  } catch (error) {
    json(res, 500, { error: error.message || 'Erro interno' });
  }
});

server.listen(PORT, () => {
  console.log(`Quadro de tarefas em http://localhost:${PORT}`);
});
