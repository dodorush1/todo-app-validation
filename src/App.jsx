import { useEffect, useMemo, useState } from 'react';
import TodoForm from './components/TodoForm';
import TodoFilters from './components/TodoFilters';
import TodoList from './components/TodoList';
import TodoSearch from './components/TodoSearch';
import { useDebounce } from './hooks/useDebounce';
import { searchTodos } from './api/todosApi';

const STORAGE_KEY = 'todos';
const SEARCH_DELAY = 300;
const HISTORY_LIMIT = 5;

function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [filter, setFilter] = useState('all');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchState, setSearchState] = useState({
    query: '',
    status: 'success',
    results: null,
    error: '',
  });
  const [history, setHistory] = useState([]);

  const trimmedQuery = searchQuery.trim();
  const debouncedQuery = useDebounce(trimmedQuery, SEARCH_DELAY);

  // Сохраняем задачи при каждом изменении
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  // Поиск запускается только по «устоявшемуся» запросу
  useEffect(() => {
    if (!debouncedQuery) return undefined;

    const controller = new AbortController();

    searchTodos(debouncedQuery, { signal: controller.signal })
      .then((matched) => {
        setSearchState({
          query: debouncedQuery,
          status: 'success',
          results: matched,
          error: '',
        });

        setHistory((prev) => {
          const withoutDuplicate = prev.filter((item) => item !== debouncedQuery);
          return [debouncedQuery, ...withoutDuplicate].slice(0, HISTORY_LIMIT);
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;

        setSearchState({
          query: debouncedQuery,
          status: 'error',
          results: null,
          error: error.message || 'Не удалось выполнить поиск задач',
        });
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  function addTodo(text) {
    const todo = { id: Date.now(), text, completed: false };
    setTodos((prev) => [todo, ...prev]);
  }

  function toggleTodo(id) {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  function editTodo(id, text) {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, text } : todo)),
    );
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  }

  // Пока debounce не догнал ввод или ответ ещё не пришёл — показываем «Поиск…»
  const isSearchActive = Boolean(trimmedQuery);
  const isSearching =
    isSearchActive &&
    (trimmedQuery !== debouncedQuery ||
      searchState.query !== debouncedQuery ||
      searchState.status === 'loading');

  // Берём свежие версии задач по id: если задачу отметили или удалили
  // во время поиска, список обновится без нового запроса
  const searchedTodos = useMemo(() => {
    if (!isSearchActive || searchState.results === null) return todos;

    const todosById = new Map(todos.map((todo) => [todo.id, todo]));

    return searchState.results
      .map((item) => todosById.get(item.id))
      .filter(Boolean);
  }, [isSearchActive, searchState.results, todos]);

  const visibleTodos = searchedTodos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;

  return (
    <div className="app">
      <header className="header">
        <h1>Список задач</h1>
        <p>Задачи сохраняются в localStorage и остаются после перезагрузки.</p>
      </header>

      <main className="panel">
        <TodoForm onAdd={addTodo} />

        <TodoSearch
          value={searchQuery}
          onChange={setSearchQuery}
          isSearching={isSearching}
          foundCount={visibleTodos.length}
          totalCount={todos.length}
          history={history}
          onPickHistory={setSearchQuery}
          onClearHistory={() => setHistory([])}
        />

        <TodoFilters
          filter={filter}
          onChange={setFilter}
          activeCount={activeCount}
          completedCount={completedCount}
          onClearCompleted={clearCompleted}
        />

        <TodoList
          todos={visibleTodos}
          filter={filter}
          query={isSearchActive ? debouncedQuery : ''}
          totalCount={todos.length}
          isSearchActive={isSearchActive}
          isSearching={isSearching}
          searchError={searchState.status === 'error' ? searchState.error : ''}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onEdit={editTodo}
        />
      </main>

      <footer className="footer">Учебный проект · React + localStorage</footer>
    </div>
  );
}
