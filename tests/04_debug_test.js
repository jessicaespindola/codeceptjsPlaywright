Feature('04 — Debug');

Scenario('percorre o login para praticar --debug e --steps', async ({ I, userData }) => {
  const user = await userData.createUser();

  I.amOnPage('/');
  I.see('Entrar no quadro');
  I.fillField('Usuário', user.username, '#login-form');
  I.fillField('Senha', user.password, '#login-form');
  I.click('Entrar', '#login-form');
  I.see(`Olá, ${user.username}`);

  // Durante o estudo, descomente a linha abaixo e rode:
  // npx codeceptjs run tests/04_debug_test.js --debug
  // pause();
});
