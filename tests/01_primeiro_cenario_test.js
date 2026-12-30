Feature('01 — Primeiro cenário');

Scenario('abre a página de login e vê o título @smoke', ({ I }) => {
  I.amOnPage('/');
  I.see('Entrar no quadro');
  I.see('Estudos CodeceptJS');
});
