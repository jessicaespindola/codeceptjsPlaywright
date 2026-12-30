Feature('02 — Ações e locators');

Scenario('faz login com labels e cria uma tarefa urgente', async ({ I, userData }) => {
  const user = await userData.createUser();

  I.amOnPage('/');
  I.fillField('Usuário', user.username, '#login-form');
  I.fillField('Senha', user.password, '#login-form');
  I.click({ role: 'button', name: 'Entrar' }, '#login-form');

  I.see('Quadro de tarefas');
  I.fillField('Título', 'Estudar locators', '#task-form');
  I.selectOption('Prioridade', 'Alta', '#task-form');
  I.checkOption('Urgente', '#task-form');
  I.click('Adicionar', '#task-form');

  I.see('Estudar locators', '#task-list');
  I.see('Alta · Urgente', '#task-list');
});
