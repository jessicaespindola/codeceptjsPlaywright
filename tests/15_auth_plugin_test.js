Feature('15 — Plugin auth');

Scenario('reusa a sessão demo pelo plugin auth @serial', async ({ I, loginAs, tasksPage }) => {
  await loginAs('demo');
  await tasksPage.seeBoard('demo');
  I.seeCookie('quadro_session');
});
