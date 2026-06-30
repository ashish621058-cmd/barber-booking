// hooks/useDebounce.js
import { useEffect, useState } from "react";

/** Returns `value` delayed by `delayMs`, useful for search-as-you-type inputs. */
export function useDebounce(value, delayMs = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
