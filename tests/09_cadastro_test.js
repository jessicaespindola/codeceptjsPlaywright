import { buildUser } from '../support/user.js';

Feature('09 — Cadastro');

Scenario('cadastra conta válida e entra em seguida @smoke', async ({ registerPage, loginPage, tasksPage }) => {
  const user = buildUser();
  await registerPage.register(user);
  await registerPage.seeSuccess();
  await registerPage.goToLogin();
  await loginPage.login(user.username, user.password);
  await tasksPage.seeBoard(user.username);
});

Scenario('recusa cadastro com campos vazios', async ({ registerPage }) => {
  await registerPage.open();
  await registerPage.submit();
  await registerPage.seeError('Preencha usuário, senha e confirmação');
});

Scenario('recusa senha e confirmação diferentes', async ({ registerPage }) => {
  const user = buildUser();
  await registerPage.register({
    username: user.username,
    password: user.password,
    confirmPassword: `${user.password}x`,
  });
  await registerPage.seeError('Senha e confirmação não conferem');
});

Scenario('recusa usuário já existente', async ({ registerPage, userData }) => {
  const user = await userData.createUser();
  await registerPage.register(user);
  await registerPage.seeError('Usuário já existe');
});

Scenario('recusa cadastro do usuário demo', async ({ registerPage }) => {
  await registerPage.register({
    username: 'demo',
    password: 'demo',
    confirmPassword: 'demo',
  });
  await registerPage.seeError('Usuário já existe');
});
