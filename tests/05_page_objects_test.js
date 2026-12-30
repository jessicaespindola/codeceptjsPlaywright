Feature('05 — Page Objects');

Scenario('cria, conclui e exclui uma tarefa usando page objects', async ({ loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();

  await loginPage.login(user.username, user.password);
  await tasksPage.seeBoard(user.username);

  await tasksPage.addTask({ title: 'Ler Page Objects', priority: 'Média' });
  await tasksPage.seeTask('Ler Page Objects');

  await tasksPage.completeTask('Ler Page Objects');
  await tasksPage.seeTask('Concluída');

  await tasksPage.deleteTask('Ler Page Objects');
  await tasksPage.dontSeeTask('Ler Page Objects');
  await tasksPage.logout();
});
