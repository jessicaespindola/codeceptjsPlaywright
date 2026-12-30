Feature('06 — Hooks, tags e dados');

let user;

Before(async ({ userData }) => {
  user = await userData.createUser();
});

After(({ I }) => {
  I.say('Cenário finalizado; o Data Object remove o usuário criado.');
});

Scenario('entra com senha mascarada e cria tarefa @smoke', async ({ I, loginPage, tasksPage }) => {
  await loginPage.open();
  await loginPage.fillCredentials(user.username, secret(user.password));
  await loginPage.submit();
  await tasksPage.seeBoard(user.username);
  await tasksPage.addTask({ title: 'Revisar hooks', priority: 'Baixa' });
  I.see('Revisar hooks', '#task-list');
});

Scenario('sai da sessão e volta para o login', async ({ loginPage, tasksPage }) => {
  await loginPage.login(user.username, secret(user.password));
  await tasksPage.logout();
});
