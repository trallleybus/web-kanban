console.log('script.js підключено');

// Дані: масив задач Kanban-дошки (назва і статус)
const tasks = [
  { title: 'Написати звіт', status: 'To Do' },
  { title: 'Вивчити базові теги HTML', status: 'To Do' },
  { title: 'Розмітка сторінки', status: 'In Progress' },
  { title: 'Налаштувати репозиторій', status: 'Done' }
];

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