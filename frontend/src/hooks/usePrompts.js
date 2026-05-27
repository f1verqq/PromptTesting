import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

export function usePrompts(searchQuery = '') {
  const [prompts,  setPrompts]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const { toast } = useApp();

  const fetchPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const params = searchQuery ? { search: searchQuery } : {};
      const data = await api.prompts.list(params);
      setPrompts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => { fetchPrompts(); }, [fetchPrompts]);

  const createPrompt = useCallback(async (data) => {
    const created = await api.prompts.create(data);
    setPrompts((prev) => [created, ...prev]);
    toast('Prompt created');
    return created;
  }, [toast]);

  const updatePrompt = useCallback(async (id, data) => {
    const updated = await api.prompts.update(id, data);
    setPrompts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    toast('Prompt saved');
    return updated;
  }, [toast]);

  const deletePrompt = useCallback(async (id) => {
    await api.prompts.delete(id);
    setPrompts((prev) => prev.filter((p) => p.id !== id));
    toast('Prompt deleted');
  }, [toast]);

  const duplicatePrompt = useCallback(async (id) => {
    const duped = await api.prompts.duplicate(id);
    setPrompts((prev) => [duped, ...prev]);
    toast('Prompt duplicated');
    return duped;
  }, [toast]);

  return { prompts, loading, error, fetchPrompts, createPrompt, updatePrompt, deletePrompt, duplicatePrompt };
}
