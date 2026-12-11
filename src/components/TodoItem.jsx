import { useRef, useState } from 'react';
import { validateTodoTitle } from '../utils/todoValidation';

/**
 * Выделяет первое вхождение query в тексте через <mark>.
 * Работает без регулярных выражений: indexOf + slice.
 */
function highlight(text, query) {
  if (!query) return text;

  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return text;

  const end = index + query.length;

  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export default function TodoItem({
  todo,
  query = '',
  onToggle,
  onDelete,
  onEdit,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);
  const [editError, setEditError] = useState('');
  // Escape отменяет правку, и тогда сохранение по потере фокуса не нужно
  const cancelledRef = useRef(false);

  function startEditing() {
    setDraft(todo.text);
    setEditError('');
    setEditing(true);
  }

  function cancelEditing() {
    setDraft(todo.text);
    setEditError('');
    setEditing(false);
  }

  function handleChange(event) {
    setDraft(event.target.value);
    if (editError) setEditError('');
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      const message = validateTodoTitle(draft);

      if (message) {
        setEditError(message);
        return;
      }

      onEdit(todo.id, draft.trim());
      setEditing(false);
    }

    if (event.key === 'Escape') {
      cancelledRef.current = true;
      cancelEditing();
    }
  }

  function handleBlur() {
    if (cancelledRef.current) {
      cancelledRef.current = false;
      return;
    }

    // С невалидным названием правку не сохраняем — возвращаем старый текст
    if (validateTodoTitle(draft)) {
      cancelEditing();
      return;
    }

    onEdit(todo.id, draft.trim());
    setEditing(false);
  }

  return (
    <li className={todo.completed ? 'todo-item completed' : 'todo-item'}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        aria-label={`Отметить «${todo.text}»`}
      />

      {editing ? (
        <div className="edit-wrap">
          <input
            className={editError ? 'todo-edit is-invalid' : 'todo-edit'}
            value={draft}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            aria-label="Редактирование задачи"
            aria-invalid={Boolean(editError)}
            autoFocus
          />
          {editError && (
            <p className="edit-error" role="alert">
              {editError}
            </p>
          )}
        </div>
      ) : (
        <span className="todo-text" onDoubleClick={startEditing}>
          {highlight(todo.text, query)}
        </span>
      )}

      <button
        type="button"
        className="delete-button"
        onClick={() => onDelete(todo.id)}
        aria-label={`Удалить «${todo.text}»`}
      >
        Удалить
      </button>
    </li>
  );
}
