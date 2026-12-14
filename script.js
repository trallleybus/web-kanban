// Обрано Vue 3, а не React: він підключається одним <script> без Babel,
// а шаблон лишається схожим на HTML, який уже є в index.html.
console.log('script.js підключено');

// Адреса API (JSONPlaceholder): мок-задачі користувача №3, completed визначає колонку To Do або Done
const API_URL = 'https://jsonplaceholder.typicode.com/todos?userId=3';

// Колонки дошки: ключ збігається з полем column у задачі, modifier потрібен для кольору колонки в CSS
const columns = [
  { key: 'todo', title: 'To Do', modifier: 'todo' },
  { key: 'inprogress', title: 'In Progress', modifier: 'progress' },
  { key: 'done', title: 'Done', modifier: 'done' }
];

// Порядок колонок: за ним задача переміщується на наступну
const columnOrder = ['todo', 'inprogress', 'done'];

// Стрілкова функція: повертає true, якщо задача лежить у колонці Done
const isDone = task => task.column === 'done';

// Функцію renderTasks із практичної роботи №7 і делегований обробник кліку з №8 прибрано:
// список тепер малює компонент TaskCard через v-for, а клік по картці обробляє подія moveNext.

// Компонент картки задачі. Дані отримує лише через props і не звертається до глобальних змінних.
// Клік по картці повідомляє батьківському компоненту подією moveNext(id)
const TaskCard = {
  props: ['id', 'title', 'description', 'column'],
  emits: ['moveNext'],
  computed: {
    // Похідні значення: статус і ознака «виконано» обчислюються з props, а не зберігаються окремо
    status() {
      const names = { todo: 'To Do', inprogress: 'In Progress', done: 'Done' };
      return names[this.column];
    },
    done() {
      return this.column === 'done';
    }
  },
  template: `
    <article :class="{ done }" :data-status="status" @click="$emit('moveNext', id)">
      <h3>{{ title }}</h3>
      <p v-if="description">{{ description }}</p>
    </article>`
};

Vue.createApp({
  components: { TaskCard },

  // Увесь стан дошки: масив задач, значення форми та стан завантаження з API
  data() {
    return {
      columns,
      tasks: [
        { id: 1, title: 'Написати звіт', description: 'Відправити звіт', column: 'todo' },
        { id: 2, title: 'Вивчити базові теги HTML', description: 'Розібратися з відмінностями між section та article', column: 'todo' },
        { id: 3, title: 'Розмітка сторінки', description: 'Заміна коментарів та div', column: 'inprogress' },
        { id: 4, title: 'Налаштувати репозиторій', description: 'Ініціалізовано git, створено .gitignore та перший коміт', column: 'done' }
      ],
      nextId: 5,
      newTitle: '',
      newColumn: 'todo',
      titleError: '',
      isLoading: false,
      hasError: false,
      statusText: ''
    };
  },

  computed: {
    // Задачі, розкладені по колонках; перераховується автоматично щоразу, коли змінюється масив tasks
    tasksByColumn() {
      const result = { todo: [], inprogress: [], done: [] };

      for (const task of this.tasks) {
        result[task.column].push(task);
      }

      return result;
    },

    // Лічильник у шапці: кількість задач у колонці Done
    doneCount() {
      return this.tasks.filter(isDone).length;
    }
  },

  methods: {
    // Подія moveNext(id) від TaskCard: задача переходить у наступну колонку (To Do -> In Progress -> Done).
    // Vue сам відстежує зміну task.column і перемальовує дошку
    moveNext(id) {
      const task = this.tasks.find(item => item.id === id);
      const position = columnOrder.indexOf(task.column);

      // Done - остання колонка, далі переміщати нікуди
      if (position === columnOrder.length - 1) {
        return;
      }

      task.column = columnOrder[position + 1];
    },

    // Власна валідація на подію input: назва без пробілів по краях має містити щонайменше 3 символи.
    // setCustomValidity блокує надсилання форми, а повідомлення дублюється текстом під полем
    validateTitle(event) {
      const input = event.target;
      const value = input.value;

      if (value !== '' && value.trim().length < 3) {
        input.setCustomValidity('Назва має містити щонайменше 3 символи');
      } else {
        input.setCustomValidity('');
      }

      this.titleError = input.validity.customError ? input.validationMessage : '';
    },

    // Подія submit (.prevent скасовує перезавантаження): додає нову задачу в масив, дошка оновлюється сама.
    // Метод спрацьовує лише після успішної перевірки required, pattern та setCustomValidity
    addTask() {
      this.tasks.push({
        id: this.nextId++,
        title: this.newTitle.trim(),
        description: '',
        column: this.newColumn
      });

      this.newTitle = '';
      this.newColumn = 'todo';
      this.titleError = '';
    },

    // Показує помилку в рядку стану
    showError(message) {
      this.hasError = true;
      this.statusText = message;
    },

    // Завантажує задачі з JSONPlaceholder (https://jsonplaceholder.typicode.com/todos?userId=3).
    // completed: true -> Done, false -> To Do. Далі Vue сам малює їх компонентами TaskCard
    async loadData() {
      this.isLoading = true;
      this.hasError = false;
      this.statusText = 'Завантаження…';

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
        const loadedTasks = data.map(item => ({
          id: `api-${item.id}`,
          title: item.title,
          description: '',
          column: item.completed ? 'done' : 'todo',
          source: 'api'
        }));

        // Задачі з попереднього завантаження замінюємо новими, власні задачі користувача лишаємо
        this.tasks = this.tasks.filter(task => task.source !== 'api').concat(loadedTasks);
        this.statusText = `Завантажено задач із сервера: ${loadedTasks.length}`;
      } catch (error) {
        this.showError('Дошку тимчасово не вдалося завантажити');
        console.error(error);
      } finally {
        this.isLoading = false;
      }
    }
  },

  // Перше завантаження даних із API після того, як застосунок змонтовано
  mounted() {
    this.loadData();
  }
}).mount('#app');