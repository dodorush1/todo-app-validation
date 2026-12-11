import TodoItem from './TodoItem';

const EMPTY_MESSAGES = {
  all: 'Пока нет ни одной задачи',
  active: 'Нет активных задач',
  completed: 'Нет выполненных задач',
};

export default function TodoList({
  todos,
  filter,
  query,
  totalCount,
  isSearchActive,
  isSearching,
  searchError,
  onToggle,
  onDelete,
  onEdit,
}) {
  if (searchError) {
    return (
      <p className="empty error-state" role="alert">
        {searchError}
      </p>
    );
  }

  if (todos.length === 0) {
    if (isSearching) {
      return <p className="empty">Ищем задачи…</p>;
    }

    if (isSearchActive) {
      return <p className="empty">По вашему запросу задачи не найдены</p>;
    }

    const message =
      totalCount === 0
        ? EMPTY_MESSAGES.all
        : EMPTY_MESSAGES[filter] ?? EMPTY_MESSAGES.all;

    return <p className="empty">{message}</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          query={query}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}
