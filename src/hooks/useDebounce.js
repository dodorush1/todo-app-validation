import { useEffect, useState } from 'react';

/**
 * Возвращает значение, которое обновляется только после паузы в delay мс.
 * Каждое изменение value перезапускает таймер.
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}
