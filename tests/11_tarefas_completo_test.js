Feature('11 — Tarefas completo');

Scenario('cria tarefas Baixa e Média sem marcar Urgente', async ({ I, loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();
  await loginPage.login(user.username, user.password);

  await tasksPage.addTask({ title: 'Prioridade padrão' });
  await tasksPage.seeTask('Prioridade padrão');
  I.see('Média', '#task-list');

  await tasksPage.addTask({ title: 'Prioridade baixa', priority: 'Baixa' });
  await tasksPage.seeTask('Prioridade baixa');
  I.see('Baixa', '#task-list');
});

Scenario('lista várias tarefas e exclui só a do meio', async ({ loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();
  await loginPage.login(user.username, user.password);

  await tasksPage.addTask({ title: 'Primeira', priority: 'Baixa' });
  await tasksPage.addTask({ title: 'Do meio', priority: 'Média' });
  await tasksPage.addTask({ title: 'Terceira', priority: 'Alta' });

  await tasksPage.seeTask('Primeira');
  await tasksPage.seeTask('Do meio');
  await tasksPage.seeTask('Terceira');

  await tasksPage.deleteTask('Do meio');
  await tasksPage.dontSeeTask('Do meio');
  await tasksPage.seeTask('Primeira');
  await tasksPage.seeTask('Terceira');
});

Scenario('reabre uma tarefa concluída', async ({ loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();
  await loginPage.login(user.username, user.password);
  await tasksPage.addTask({ title: 'Reabrir item', priority: 'Média' });

  await tasksPage.completeTask('Reabrir item');
  await tasksPage.seeTask('Concluída');

  await tasksPage.reopenTask('Reabrir item');
  await tasksPage.dontSeeTask('Concluída');
  await tasksPage.seeTask('Reabrir item');
});

Scenario('recusa título só com espaços', async ({ I, loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();
  await loginPage.login(user.username, user.password);
  I.fillField('Título', '    ', '#task-form');
  I.click('Adicionar', '#task-form');
  await tasksPage.seeError('Informe o título da tarefa');
  await tasksPage.seeEmpty();
});

Scenario('volta ao estado vazio depois de excluir a última tarefa', async ({ loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();
  await loginPage.login(user.username, user.password);
  await tasksPage.addTask({ title: 'Única', priority: 'Alta' });
  await tasksPage.deleteTask('Única');
  await tasksPage.seeEmpty();
});
