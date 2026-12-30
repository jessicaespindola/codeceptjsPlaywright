const { I } = inject();

class LoginPage {
  url = '/';
  root = '#login-view';
  form = '#login-form';
  fields = {
    username: 'Usuário',
    password: 'Senha',
  };
  error = '#login-error';

  _before() {
    I.amOnPage(this.url);
    I.see('Entrar no quadro');
  }

  open() {
    I.amOnPage(this.url);
    I.see('Entrar no quadro');
  }

  fillCredentials(username, password) {
    I.fillField(this.fields.username, username, this.form);
    I.fillField(this.fields.password, password, this.form);
  }

  submit() {
    I.click('Entrar', this.form);
  }

  login(username, password) {
    this.fillCredentials(username, password);
    this.submit();
  }

  seeError(message) {
    I.see(message, this.error);
  }
}

export default LoginPage;
