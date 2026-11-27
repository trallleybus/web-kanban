console.log('script.js підключено');

// Прибирає статичні картки з index.html: вони лишаються в розмітці лише як орієнтир структури
document.querySelectorAll('.column article').forEach(card => card.remove());

// Дані: масив задач Kanban-дошки (назва, опис, статус і колонка)
const tasks = [
  { title: 'Написати звіт', description: 'Відправити звіт', status: 'To Do', column: 'todo' },
  { title: 'Вивчити базові теги HTML', description: 'Розібратися з відмінностями між section та article', status: 'To Do', column: 'todo' },
  { title: 'Розмітка сторінки', description: 'Заміна коментарів та div', status: 'In Progress', column: 'inprogress' },
  { title: 'Налаштувати репозиторій', description: 'Ініціалізовано git, створено .gitignore та перший коміт', status: 'Done', column: 'done' }
];

// Контейнери трьох колонок (ключ збігається з полем column у задачі) та лічильник у шапці
const columnLists = {
  todo: document.querySelector('#todo-list'),
  inprogress: document.querySelector('#inprogress-list'),
  done: document.querySelector('#done-list')
};
const doneCount = document.querySelector('#done-count');

// Стрілкова функція: повертає true, якщо задача має статус 'Done'
const isDone = task => task.status === 'Done';

// Підраховує кількість задач у кожному статусі та виводить підсумок у консоль
function countByStatus(taskList) {
  let todo = 0;
  let inProgress = 0;
  let done = 0;

  for (const task of taskList) {
    if (task.status === 'To Do') {
      todo++;
    } else if (task.status === 'In Progress') {
      inProgress++;
    } else if (task.status === 'Done') {
      done++;
    }
  }

  console.log(`Усього задач: ${taskList.length}`);
  console.log(`To Do: ${todo}`);
  console.log(`In Progress: ${inProgress}`);
  console.log(`Done: ${done}`);
}

// Виводить кожну задачу та позначає виконані (статус 'Done') галочкою
function markDoneTasks(taskList) {
  for (const task of taskList) {
    if (isDone(task)) {
      console.log(`✔ ${task.title} — виконано`);
    } else {
      console.log(`○ ${task.title} — ${task.status}`);
    }
  }
}

countByStatus(tasks);
markDoneTasks(tasks);

console.log(`Перша задача виконана: ${isDone(tasks[0])}`);
console.log(`Остання задача виконана: ${isDone(tasks[tasks.length - 1])}`);

// Рендер дошки: очищає колонки від карток і створює article для кожної задачі масиву
function renderTasks(taskList) {
  for (const columnName of Object.keys(columnLists)) {
    columnLists[columnName].querySelectorAll('article').forEach(card => card.remove());
  }

  for (const task of taskList) {
    const card = document.createElement('article');
    const title = document.createElement('h3');
    const description = document.createElement('p');

    title.textContent = task.title;
    description.textContent = task.description;
    card.append(title, description);

    card.dataset.status = task.status;
    if (isDone(task)) {
      card.classList.add('done');
    }

    columnLists[task.column].append(card);
  }
}

renderTasks(tasks);

// Оновлює лічильник у шапці: кількість задач у колонці Done
function updateDoneCount(taskList) {
  let count = 0;

  for (const task of taskList) {
    if (task.column === 'done') {
      count++;
    }
  }

  doneCount.textContent = `Виконано задач: ${count}`;
}

updateDoneCount(tasks);