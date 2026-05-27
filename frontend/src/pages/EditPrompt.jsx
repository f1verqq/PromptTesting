import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PromptEditor from '../components/PromptEditor';
import { PageLoader, ErrorState } from '../components/LoadingSkeleton';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';

export default function EditPrompt() {
  const { id }        = useParams();
  const navigate      = useNavigate();
  const { toast }     = useApp();
  const [prompt,   setPrompt]   = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    api.prompts.get(id)
      .then(setPrompt)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      await api.prompts.update(id, data);
      toast('Prompt saved');
      navigate(`/prompts/${id}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8"><PageLoader /></div>;
  if (error)   return <div className="p-8"><ErrorState message={error} /></div>;

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(`/prompts/${id}`)} className="btn-ghost py-1.5 px-2">
          <ArrowLeft size={15} />
        </button>
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Edit Prompt</h1>
          <p className="text-sm text-zinc-500 mt-0.5 truncate max-w-xs">{prompt.name}</p>
        </div>
      </div>

      <div className="card p-6">
        <PromptEditor initial={prompt} onSubmit={handleSubmit} loading={saving} submitLabel="Save Changes" />
      </div>
    </div>
  );
}
