import { buildUser } from '../support/user.js';

Feature('12 — API');

Scenario('health responde ok', async ({ I }) => {
  await I.sendGetRequest('/api/health');
  I.seeResponseCodeIsSuccessful();
  I.seeResponseContainsJson({ ok: true });
});

Scenario('login da API valida corpo e credencial', async ({ I }) => {
  await I.sendPostRequest('/api/login', { username: '', password: '' });
  I.seeResponseCodeIs(400);

  await I.sendPostRequest('/api/login', { username: 'demo', password: 'errada' });
  I.seeResponseCodeIs(401);
});

Scenario('cadastro da API valida conflito e confirmação', async ({ I, userData }) => {
  const user = buildUser();

  await I.sendPostRequest('/api/register', {
    username: user.username,
    password: user.password,
    confirmPassword: 'outra',
  });
  I.seeResponseCodeIs(400);

  await I.sendPostRequest('/api/register', {
    username: user.username,
    password: user.password,
    confirmPassword: user.password,
  });
  I.seeResponseCodeIs(201);
  userData.track(user.username);

  await I.sendPostRequest('/api/register', {
    username: user.username,
    password: user.password,
    confirmPassword: user.password,
  });
  I.seeResponseCodeIs(409);
});

Scenario('protege e valida o CRUD de tarefas', async ({ I, userData }) => {
  await I.sendGetRequest('/api/tasks');
  I.seeResponseCodeIs(401);

  const user = await userData.createUser();
  const login = await I.sendPostRequest('/api/login', {
    username: user.username,
    password: user.password,
  });
  I.amBearerAuthenticated(secret(login.data.token));

  await I.sendPostRequest('/api/tasks', { title: '   ' });
  I.seeResponseCodeIs(400);

  const created = await I.sendPostRequest('/api/tasks', {
    title: 'Via API',
    priority: 'Urgente demais',
  });
  I.seeResponseCodeIs(201);
  I.seeResponseContainsJson({ title: 'Via API', priority: 'Média', done: false });

  await I.sendPatchRequest(`/api/tasks/${created.data.id}`, { done: true });
  I.seeResponseCodeIsSuccessful();
  I.seeResponseContainsJson({ done: true });

  await I.sendPatchRequest(`/api/tasks/${created.data.id}`, { done: false });
  I.seeResponseCodeIsSuccessful();
  I.seeResponseContainsJson({ done: false });

  await I.sendPatchRequest('/api/tasks/999999', { done: true });
  I.seeResponseCodeIs(404);

  await I.sendDeleteRequest('/api/tasks/999999');
  I.seeResponseCodeIs(404);

  await I.sendDeleteRequest(`/api/tasks/${created.data.id}`);
  I.seeResponseCodeIsSuccessful();
});

Scenario('apaga usuário cadastrado e recusa demo', async ({ I, userData }) => {
  const user = await userData.createUser();

  await I.sendDeleteRequest(`/api/users/${user.username}`);
  I.seeResponseCodeIsSuccessful();

  await I.sendPostRequest('/api/login', {
    username: user.username,
    password: user.password,
  });
  I.seeResponseCodeIs(401);

  await I.sendDeleteRequest('/api/users/demo');
  I.seeResponseCodeIs(404);
});

Scenario('reset limpa usuários e tarefas @serial', async ({ I, userData }) => {
  const user = await userData.createUser();
  const login = await I.sendPostRequest('/api/login', {
    username: user.username,
    password: user.password,
  });
  I.amBearerAuthenticated(secret(login.data.token));
  await I.sendPostRequest('/api/tasks', { title: 'Some depois do reset' });

  await I.sendPostRequest('/api/reset', {});
  I.seeResponseCodeIsSuccessful();

  await I.sendPostRequest('/api/login', {
    username: user.username,
    password: user.password,
  });
  I.seeResponseCodeIs(401);

  const demo = await I.sendPostRequest('/api/login', {
    username: 'demo',
    password: 'demo',
  });
  I.seeResponseCodeIsSuccessful();
  I.amBearerAuthenticated(secret(demo.data.token));
  await I.sendGetRequest('/api/tasks');
  I.seeResponseCodeIsSuccessful();
  I.seeResponseEquals([]);
});
