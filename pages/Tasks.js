const { I } = inject();

class TasksPage {
  root = '#board-view';
  form = '#task-form';
  list = '#task-list';
  welcome = '#welcome';
  error = '#task-error';
  empty = '#empty-state';

  _before() {
    I.waitForVisible(this.root);
  }

  seeBoard(username = 'demo') {
    I.see('Quadro de tarefas');
    I.see(`Olá, ${username}`, this.welcome);
  }

  addTask({ title, priority = 'Média', urgent = false }) {
    I.fillField('Título', title, this.form);
    I.selectOption('Prioridade', priority, this.form);
    if (urgent) {
      I.checkOption('Urgente', this.form);
    }
    I.click('Adicionar', this.form);
  }

  seeTask(title) {
    I.see(title, this.list);
  }

  dontSeeTask(title) {
    I.dontSee(title, this.list);
  }

  completeTask(title) {
    I.checkOption(`Concluir ${title}`, this.list);
  }

  reopenTask(title) {
    I.uncheckOption(`Concluir ${title}`, this.list);
  }

  seeEmpty() {
    I.see('Nenhuma tarefa ainda.', this.empty);
  }

  deleteTask(title) {
    I.click(`Excluir ${title}`, this.list);
  }

  seeError(message) {
    I.see(message, this.error);
  }

  logout() {
    I.click('Sair', this.root);
    I.see('Entrar no quadro');
  }
}

export default TasksPage;
