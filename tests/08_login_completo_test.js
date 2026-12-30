Feature('08 — Login completo');

Scenario('entra com demo / demo @smoke', async ({ loginPage, tasksPage }) => {
  await loginPage.login('demo', secret('demo'));
  await tasksPage.seeBoard('demo');
});

Scenario('recusa login só com usuário', async ({ I, loginPage }) => {
  await loginPage.open();
  I.fillField('Usuário', 'demo', '#login-form');
  await loginPage.submit();
  await loginPage.seeError('Informe usuário e senha');
  I.dontSee('Quadro de tarefas');
});

Scenario('recusa login só com senha', async ({ I, loginPage }) => {
  await loginPage.open();
  I.fillField('Senha', 'demo', '#login-form');
  await loginPage.submit();
  await loginPage.seeError('Informe usuário e senha');
  I.dontSee('Quadro de tarefas');
});

Scenario('recusa usuário inexistente', async ({ loginPage }) => {
  await loginPage.login('ninguem', 'qualquer');
  await loginPage.seeError('Usuário ou senha inválidos');
});

Scenario('aceita usuário com espaços nas pontas', async ({ loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();
  await loginPage.login(`  ${user.username}  `, user.password);
  await tasksPage.seeBoard(user.username);
});

Scenario('mantém a sessão depois de recarregar a página', async ({ I, loginPage, tasksPage, userData }) => {
  const user = await userData.createUser();
  await loginPage.login(user.username, user.password);
  await tasksPage.seeBoard(user.username);
  I.refreshPage();
  await tasksPage.seeBoard(user.username);
});

Scenario('permanece no login quando não há sessão', async ({ I, loginPage }) => {
  await loginPage.open();
  I.dontSee('Olá,');
  I.see('Entrar no quadro');
});
