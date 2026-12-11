export const MAX_TODO_LENGTH = 100;

/**
 * Проверяет название задачи и возвращает текст ошибки.
 * Пустая строка означает, что всё в порядке.
 */
export function validateTodoTitle(rawValue) {
  const trimmed = rawValue.trim();

  if (!trimmed) {
    return 'Название задачи не может быть пустым';
  }

  if (rawValue.length > MAX_TODO_LENGTH) {
    return `Максимальная длина — ${MAX_TODO_LENGTH} символов (сейчас ${rawValue.length})`;
  }

  return '';
}
