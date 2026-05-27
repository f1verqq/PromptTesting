import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Copy, Trash2, FlaskConical, Clock } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { api } from '../utils/api';
import { PageLoader, ErrorState } from '../components/LoadingSkeleton';
import { useApp } from '../context/AppContext';
import { tagColor } from '../utils/constants';

function Section({ label, children }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider mb-2">{label}</p>
      {children}
    </div>
  );
}

export default function PromptDetail() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { toast }    = useApp();
  const [prompt,  setPrompt]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    api.prompts.get(id)
      .then(setPrompt)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Delete this prompt and all its test results?')) return;
    try {
      await api.prompts.delete(id);
      toast('Prompt deleted');
      navigate('/library');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleDuplicate = async () => {
    try {
      const duped = await api.prompts.duplicate(id);
      toast('Prompt duplicated');
      navigate(`/prompts/${duped.id}`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (loading) return <div className="p-8"><PageLoader /></div>;
  if (error)   return <div className="p-8"><ErrorState message={error} /></div>;

  const tags = Array.isArray(prompt.tags) ? prompt.tags : [];

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      {/* Nav */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/library')} className="btn-ghost py-1.5 px-2">
          <ArrowLeft size={15} />
        </button>
        <span className="text-xs text-zinc-600">Library</span>
        <span className="text-xs text-zinc-700">/</span>
        <span className="text-xs text-zinc-400 truncate max-w-xs">{prompt.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">{prompt.name}</h1>
          {prompt.description && (
            <p className="text-sm text-zinc-400 mt-1">{prompt.description}</p>
          )}
          <div className="flex items-center gap-2 mt-2 text-xs text-zinc-600">
            <Clock size={11} />
            Created {format(new Date(prompt.created_at), 'MMM d, yyyy')}
            {prompt.updated_at !== prompt.created_at && (
              <span>· Updated {formatDistanceToNow(new Date(prompt.updated_at), { addSuffix: true })}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => navigate(`/test?prompt_id=${id}`)} className="btn-primary">
            <FlaskConical size={14} />
            Test
          </button>
          <button onClick={() => navigate(`/prompts/${id}/edit`)} className="btn-ghost">
            <Pencil size={14} />
          </button>
          <button onClick={handleDuplicate} className="btn-ghost">
            <Copy size={14} />
          </button>
          <button onClick={handleDelete} className="btn-danger">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span key={tag} className={`badge border px-2.5 py-1 text-xs ${tagColor(tag)}`}>{tag}</span>
          ))}
        </div>
      )}

      {/* Prompt content */}
      <div className="space-y-5">
        {prompt.system_prompt && (
          <Section label="System Prompt">
            <div className="card bg-zinc-900/80 p-4">
              <pre className="font-mono text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {prompt.system_prompt}
              </pre>
            </div>
          </Section>
        )}

        {prompt.user_template && (
          <Section label="User Template">
            <div className="card bg-zinc-900/80 p-4">
              <pre className="font-mono text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {prompt.user_template}
              </pre>
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
