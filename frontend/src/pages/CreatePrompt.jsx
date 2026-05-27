import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PromptEditor from '../components/PromptEditor';
import { usePrompts } from '../hooks/usePrompts';
import { useApp } from '../context/AppContext';
import { useState } from 'react';

export default function CreatePrompt() {
  const navigate       = useNavigate();
  const { toast }      = useApp();
  const { createPrompt } = usePrompts();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const created = await createPrompt(data);
      navigate(`/prompts/${created.id}`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/library')} className="btn-ghost py-1.5 px-2">
          <ArrowLeft size={15} />
        </button>
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">New Prompt</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Add a prompt to your library</p>
        </div>
      </div>

      <div className="card p-6">
        <PromptEditor onSubmit={handleSubmit} loading={loading} submitLabel="Create Prompt" />
      </div>
    </div>
  );
}
