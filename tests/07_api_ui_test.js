Feature('07 — API + UI');

Scenario('cria tarefa pela API e confere no quadro', async ({ I, loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();
  const login = await I.sendPostRequest('/api/login', {
    username: user.username,
    password: user.password,
  });
  I.seeResponseCodeIsSuccessful();

  I.amBearerAuthenticated(secret(login.data.token));
  const created = await I.sendPostRequest('/api/tasks', {
    title: 'Preparada via REST',
    priority: 'Alta',
    urgent: true,
  });
  I.seeResponseCodeIs(201);

  await loginPage.login(user.username, secret(user.password));
  await tasksPage.seeBoard(user.username);
  await tasksPage.seeTask('Preparada via REST');
  I.see('Alta · Urgente', '#task-list');

  I.amBearerAuthenticated(secret(login.data.token));
  await I.sendDeleteRequest(`/api/tasks/${created.data.id}`);
  I.seeResponseCodeIsSuccessful();
});

Scenario('lista tarefas pela API depois de criar na UI', async ({ I, loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();

  await loginPage.login(user.username, secret(user.password));
  await tasksPage.addTask({ title: 'Criada na UI', priority: 'Baixa' });

  const login = await I.sendPostRequest('/api/login', {
    username: user.username,
    password: user.password,
  });
  I.amBearerAuthenticated(secret(login.data.token));

  await I.sendGetRequest('/api/tasks');
  I.seeResponseCodeIsSuccessful();
  I.seeResponseContainsJson({ title: 'Criada na UI', priority: 'Baixa', done: false });
});
