const loginCases = new DataTable(['usuario', 'senha', 'erro']);
loginCases.add(['', '', 'Informe usuário e senha']);
loginCases.add(['demo', '', 'Informe usuário e senha']);
loginCases.add(['', 'demo', 'Informe usuário e senha']);
loginCases.add(['demo', 'errada', 'Usuário ou senha inválidos']);
loginCases.add(['ninguem', 'qualquer', 'Usuário ou senha inválidos']);

Feature('13 — Data driven');

Data(loginCases).Scenario('recusa login inválido', async ({ I, current, loginPage }) => {
  await loginPage.open();
  if (current.usuario) {
    I.fillField('Usuário', current.usuario, '#login-form');
  }
  if (current.senha) {
    I.fillField('Senha', current.senha, '#login-form');
  }
  await loginPage.submit();
  await loginPage.seeError(current.erro);
  I.dontSee('Quadro de tarefas');
});
