const { I } = inject();

class TaskList {
  root = '#task-list';

  seeTitle(title) {
    within(this.root, () => {
      I.see(title);
    });
  }

  seeCount(count) {
    I.seeNumberOfElements(`${this.root} li`, count);
  }

  deleteByLocator(title) {
    I.click(locate('button').withText('Excluir').inside(locate('li').withText(title)).as(`excluir ${title}`));
  }
}

export default TaskList;
