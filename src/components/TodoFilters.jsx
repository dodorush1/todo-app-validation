const FILTERS = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
];

export default function TodoFilters({
  filter,
  onChange,
  activeCount,
  completedCount,
  onClearCompleted,
}) {
  return (
    <div className="filters">
      <div className="filter-buttons">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={filter === item.value ? 'filter active' : 'filter'}
            onClick={() => onChange(item.value)}
            aria-pressed={filter === item.value}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="filters-info">
        <span className="muted small">Осталось: {activeCount}</span>

        {completedCount > 0 && (
          <button type="button" className="link-button" onClick={onClearCompleted}>
            Удалить выполненные ({completedCount})
          </button>
        )}
      </div>
    </div>
  );
}
