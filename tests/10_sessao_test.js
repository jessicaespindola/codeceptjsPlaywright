Feature('10 — Sessão');

Scenario('bloqueia API depois do logout', async ({ I, loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();
  await loginPage.login(user.username, user.password);
  await tasksPage.logout();

  await I.sendGetRequest('/api/me');
  I.seeResponseCodeIs(401);
  await I.sendGetRequest('/api/tasks');
  I.seeResponseCodeIs(401);
});

Scenario('recusa token inválido', async ({ I }) => {
  I.amBearerAuthenticated('token-invalido');
  await I.sendGetRequest('/api/me');
  I.seeResponseCodeIs(401);
});

Scenario('isola o quadro entre dois usuários no mesmo browser', async ({ loginPage, tasksPage, userData }) => {
  const first = await userData.createUser();
  const second = await userData.createUser();

  await loginPage.login(first.username, first.password);
  await tasksPage.addTask({ title: 'Tarefa do primeiro', priority: 'Alta' });
  await tasksPage.logout();

  await loginPage.login(second.username, second.password);
  await tasksPage.seeBoard(second.username);
  await tasksPage.dontSeeTask('Tarefa do primeiro');
  await tasksPage.addTask({ title: 'Tarefa do segundo', priority: 'Baixa' });
  await tasksPage.logout();

  await loginPage.login(first.username, first.password);
  await tasksPage.seeTask('Tarefa do primeiro');
  await tasksPage.dontSeeTask('Tarefa do segundo');
});
