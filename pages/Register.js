const { I, userData } = inject();

class RegisterPage {
  root = '#register-view';
  form = '#register-form';
  fields = {
    username: 'Novo usuário',
    password: 'Senha da conta',
    confirmPassword: 'Confirmar senha',
  };
  error = '#register-error';
  success = '#register-success';

  _before() {
    I.amOnPage('/');
    I.click('Criar conta');
    I.see('Criar conta');
  }

  open() {
    I.amOnPage('/');
    I.click('Criar conta');
    I.see('Criar conta');
  }

  fillForm({ username, password, confirmPassword }) {
    I.fillField(this.fields.username, username, this.form);
    I.fillField(this.fields.password, password, this.form);
    I.fillField(this.fields.confirmPassword, confirmPassword, this.form);
  }

  submit() {
    I.click('Cadastrar', this.form);
  }

  register({ username, password, confirmPassword = password }) {
    this.fillForm({ username, password, confirmPassword });
    this.submit();
    userData.track(username);
  }

  seeError(message) {
    I.see(message, this.error);
  }

  seeSuccess(message = 'Conta criada') {
    I.see(message, this.success);
  }

  goToLogin() {
    I.click('Entrar', this.root);
    I.see('Entrar no quadro');
  }
}

export default RegisterPage;
