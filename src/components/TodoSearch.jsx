import { useRef } from 'react';

export default function TodoSearch({
  value,
  onChange,
  isSearching,
  foundCount,
  totalCount,
  history,
  onPickHistory,
  onClearHistory,
}) {
  const inputRef = useRef(null);

  function handleClear() {
    onChange('');
    // После очистки возвращаем курсор в поле поиска
    inputRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      handleClear();
    }
  }

  return (
    <div className="todo-search">
      <div className="search-row">
        <div className="search-field">
          <input
            ref={inputRef}
            type="search"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Поиск по задачам"
            aria-label="Поиск по задачам"
          />
          {isSearching && (
            <span className="search-status" aria-live="polite">
              Поиск…
            </span>
          )}
        </div>

        {value && (
          <button type="button" className="secondary" onClick={handleClear}>
            Очистить
          </button>
        )}
      </div>

      {value && (
        <p className="search-count small">
          Найдено: {foundCount} из {totalCount}
        </p>
      )}

      {history.length > 0 && (
        <div className="search-history">
          <span className="muted small">Недавние запросы:</span>
          {history.map((item) => (
            <button
              key={item}
              type="button"
              className="chip"
              onClick={() => onPickHistory(item)}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            className="link-button"
            onClick={onClearHistory}
          >
            Очистить историю
          </button>
        </div>
      )}
    </div>
  );
}
