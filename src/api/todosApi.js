const STORAGE_KEY = 'todos';
const MOCK_DELAY_MS = 250;

function readStoredTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function createAbortError() {
  return new DOMException('Поиск отменён', 'AbortError');
}

/**
 * Имитация серверного поиска: читаем задачи из localStorage с задержкой.
 * Поддерживает AbortSignal — как обычный fetch.
 */
export function searchTodos(query, { signal } = {}) {
  const normalized = query.trim().toLowerCase();

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError());
      return;
    }

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);

      const todos = readStoredTodos();
      const matched = normalized
        ? todos.filter((todo) => todo.text.toLowerCase().includes(normalized))
        : todos;

      console.info(`[API] searchTodos("${normalized}") → ${matched.length}`);
      resolve(matched);
    }, MOCK_DELAY_MS);

    function onAbort() {
      clearTimeout(timerId);
      reject(createAbortError());
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
