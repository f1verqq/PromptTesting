import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

export function useTests(filters = {}) {
  const [tests,   setTests]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const { toast } = useApp();

  const fetchTests = useCallback(async () => {
    setLoading(true);
    try {
      const { tests: rows, total: count } = await api.tests.list(filters);
      setTests(rows);
      setTotal(count);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetchTests(); }, [fetchTests]);

  const deleteTest = useCallback(async (id) => {
    await api.tests.delete(id);
    setTests((prev) => prev.filter((t) => t.id !== id));
    setTotal((n) => n - 1);
    toast('Test deleted');
  }, [toast]);

  const rateTest = useCallback(async (id, quality_score, notes) => {
    const updated = await api.tests.rate(id, { quality_score, notes });
    setTests((prev) => prev.map((t) => (t.id === id ? updated : t)));
    toast('Rating saved');
    return updated;
  }, [toast]);

  return { tests, total, loading, error, fetchTests, deleteTest, rateTest };
}
