Feature('14 — Locators avançados e grab');

Scenario('usa within, locate, cookie e grab no quadro', async ({ I, loginPage, tasksPage, taskList, userData }) => {
  const user = await userData.createUser();
  await loginPage.login(user.username, secret(user.password));
  await tasksPage.seeBoard(user.username);
  I.seeCookie('quadro_session');

  await tasksPage.addTask({ title: 'Primeira avançada', priority: 'Alta' });
  await tasksPage.addTask({ title: 'Segunda avançada', priority: 'Baixa' });

  await taskList.seeCount(2);
  await taskList.seeTitle('Primeira avançada');
  await taskList.deleteByLocator('Segunda avançada');
  await taskList.seeCount(1);
  await tasksPage.dontSeeTask('Segunda avançada');

  const welcome = await I.grabTextFrom('#welcome');
  I.see(welcome);
  I.waitForText('Primeira avançada', 5, '#task-list');
});
