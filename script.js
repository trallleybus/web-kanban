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

// Адреса API (JSONPlaceholder): мок-задачі користувача №3, completed визначає колонку To Do або Done
const API_URL = 'https://jsonplaceholder.typicode.com/todos?userId=3';

// Кнопка «Оновити» та рядок стану завантаження або помилки
const refreshButton = document.querySelector('#refresh-btn');
const boardStatus = document.querySelector('#board-status');

// Форма додавання задачі: сама форма, поле назви, вибір колонки та елемент повідомлення про помилку
const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#task-title');
const columnSelect = document.querySelector('#task-column');
const titleError = document.querySelector('#title-error');

// Порядок колонок (для переміщення на наступну) і відповідні їм статуси задач
const columnOrder = ['todo', 'inprogress', 'done'];
const statusByColumn = { todo: 'To Do', inprogress: 'In Progress', done: 'Done' };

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

  for (const [index, task] of taskList.entries()) {
    const card = document.createElement('article');
    const title = document.createElement('h3');

    title.textContent = task.title;
    card.append(title);

    // Опис є не в усіх задач: задачі з форми його не мають
    if (task.description) {
      const description = document.createElement('p');
      description.textContent = task.description;
      card.append(description);
    }

    card.dataset.index = index;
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

// Власна валідація на подію input: назва без пробілів по краях має містити щонайменше 3 символи.
// setCustomValidity блокує надсилання форми, а повідомлення дублюється текстом під полем
titleInput.addEventListener('input', () => {
  const value = titleInput.value;

  if (value !== '' && value.trim().length < 3) {
    titleInput.setCustomValidity('Назва має містити щонайменше 3 символи');
  } else {
    titleInput.setCustomValidity('');
  }

  titleError.textContent = titleInput.validity.customError ? titleInput.validationMessage : '';
});

// Подія submit: скасовує перезавантаження, додає нову задачу в масив і перемальовує дошку.
// Обробник спрацьовує лише після успішної перевірки required, pattern та setCustomValidity
form.addEventListener('submit', event => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const column = columnSelect.value;

  tasks.push({ title, description: '', status: statusByColumn[column], column });

  renderTasks(tasks);
  updateDoneCount(tasks);

  form.reset();
  titleError.textContent = '';
});

// Подія click з делегуванням: один обробник на кожен із трьох контейнерів, картку визначаємо через e.target.
// Задача переходить у наступну колонку (To Do -> In Progress -> Done), у Done залишається
function moveTaskOnClick(event) {
  const card = event.target.closest('article');

  if (!card) {
    return;
  }

  const task = tasks[Number(card.dataset.index)];
  const position = columnOrder.indexOf(task.column);

  if (position === columnOrder.length - 1) {
    return;
  }

  task.column = columnOrder[position + 1];
  task.status = statusByColumn[task.column];

  renderTasks(tasks);
  updateDoneCount(tasks);
}

for (const list of Object.values(columnLists)) {
  list.addEventListener('click', moveTaskOnClick);
}

// Вмикає або вимикає стан завантаження: текст у рядку стану та заблокована кнопка «Оновити»
function setLoading(isLoading) {
  refreshButton.disabled = isLoading;

  if (isLoading) {
    boardStatus.classList.remove('is-error');
    boardStatus.textContent = 'Завантаження…';
  }
}

// Показує користувачу зрозуміле повідомлення про помилку в рядку стану
function showError(message) {
  boardStatus.classList.add('is-error');
  boardStatus.textContent = message;
}

// Завантажує задачі з JSONPlaceholder (https://jsonplaceholder.typicode.com/todos?userId=3)
// і виводить їх на дошку тією самою функцією renderTasks. completed: true -> Done, false -> To Do
async function loadData() {
  setLoading(true);

  try {
    const response = await fetch(API_URL);

    // fetch не вважає 404 чи 500 помилкою, тому статус перевіряємо вручну
    if (!response.ok) {
      throw new Error(`Сервер відповів кодом ${response.status}`);
    }

    const data = await response.json();
    console.log('Відповідь API:', data);

    if (!Array.isArray(data)) {
      throw new Error('Неочікувана структура відповіді API');
    }

    // Зіставляємо поля API (title, completed) з формою об'єкта задачі нашої дошки
    const loadedTasks = data.map(item => {
      const column = item.completed ? 'done' : 'todo';
      return { title: item.title, description: '', status: statusByColumn[column], column, source: 'api' };
    });

    // Задачі з попереднього завантаження замінюємо новими, власні задачі користувача лишаємо
    for (let i = tasks.length - 1; i >= 0; i--) {
      if (tasks[i].source === 'api') {
        tasks.splice(i, 1);
      }
    }
    tasks.push(...loadedTasks);

    renderTasks(tasks);
    updateDoneCount(tasks);
    boardStatus.textContent = `Завантажено задач із сервера: ${loadedTasks.length}`;
  } catch (error) {
    showError('Дошку тимчасово не вдалося завантажити');
    console.error(error);
  } finally {
    setLoading(false);
  }
}

// Кнопка «Оновити»: повторний запит після збою без перезавантаження сторінки
refreshButton.addEventListener('click', loadData);

loadData();