Feature('03 — Asserções e fluxos negativos');

Scenario('mostra erro quando o login está vazio', ({ I }) => {
  I.amOnPage('/');
  I.click('Entrar', '#login-form');
  I.see('Informe usuário e senha', '#login-error');
  I.dontSee('Quadro de tarefas');
  I.seeElement('#login-error');
});

Scenario('mostra erro quando a senha é inválida', ({ I }) => {
  I.amOnPage('/');
  I.fillField('Usuário', 'demo', '#login-form');
  I.fillField('Senha', 'errada', '#login-form');
  I.seeInField('Usuário', 'demo');
  I.click('Entrar', '#login-form');
  I.see('Usuário ou senha inválidos', '#login-error');
  I.dontSee('Olá, demo');
});

Scenario('impede criar tarefa sem título', async ({ I, userData }) => {
  const user = await userData.createUser();

  I.amOnPage('/');
  I.fillField('Usuário', user.username, '#login-form');
  I.fillField('Senha', user.password, '#login-form');
  I.click('Entrar', '#login-form');
  I.click('Adicionar', '#task-form');
  I.see('Informe o título da tarefa', '#task-error');
  I.see('Nenhuma tarefa ainda.');
});
