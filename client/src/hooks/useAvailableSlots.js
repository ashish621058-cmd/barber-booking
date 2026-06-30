// hooks/useAvailableSlots.js
import { useEffect, useState } from "react";
import { getAvailableSlots } from "../services/api";

/**
 * Fetches slot availability for a given date + serviceId.
 * Re-fetches automatically whenever either changes.
 */
export function useAvailableSlots(date, serviceId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!date || !serviceId) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);

    getAvailableSlots(date, serviceId)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date, serviceId]);

  return { data, loading, error };
}
