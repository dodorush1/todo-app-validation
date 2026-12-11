import { useRef, useState } from 'react';
import { MAX_TODO_LENGTH, validateTodoTitle } from '../utils/todoValidation';

export default function TodoForm({ onAdd }) {
  const [text, setText] = useState('');
  const [touched, setTouched] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const inputRef = useRef(null);

  const error = validateTodoTitle(text);
  const isTooLong = text.length > MAX_TODO_LENGTH;
  const isNearLimit = text.length >= MAX_TODO_LENGTH - 15 && !isTooLong;

  // О пустом поле сообщаем только после blur или попытки отправить форму,
  // а про превышение длины — сразу, пока пользователь печатает
  const showError = Boolean(error) && (isTooLong || touched || hasSubmitted);

  const describedBy = showError
    ? 'todo-form-error todo-form-counter'
    : 'todo-form-counter';

  function handleSubmit(event) {
    event.preventDefault();

    if (error) {
      setHasSubmitted(true);
      inputRef.current?.focus();
      return;
    }

    onAdd(text.trim());
    setText('');
    setTouched(false);
    setHasSubmitted(false);
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <input
          ref={inputRef}
          className={showError ? 'todo-input is-invalid' : 'todo-input'}
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="Что нужно сделать?"
          aria-label="Текст новой задачи"
          aria-invalid={showError}
          aria-describedby={describedBy}
        />
        <button type="submit" disabled={isTooLong}>
          Добавить
        </button>
      </div>

      <div className="form-meta">
        {showError ? (
          <p className="form-error" id="todo-form-error" role="alert">
            {error}
          </p>
        ) : (
          <span />
        )}

        <span
          id="todo-form-counter"
          className={
            isTooLong ? 'char-counter is-over' : isNearLimit ? 'char-counter is-near' : 'char-counter'
          }
        >
          {text.length} / {MAX_TODO_LENGTH}
        </span>
      </div>
    </form>
  );
}
