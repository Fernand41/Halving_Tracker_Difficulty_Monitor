import { useState, useEffect } from 'react';
import { getDifficultyHistory } from '../services/api';

export function useDifficultyHistory() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  async function load() {
    try {
      setError(null);
      const result = await getDifficultyHistory();
      setData(result.history);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 600000);
    return () => clearInterval(interval);
  }, []);

  return { data, loading, error, refresh: load };
}