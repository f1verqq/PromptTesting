import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import PromptCard from '../components/PromptCard';
import { SkeletonCard, ErrorState } from '../components/LoadingSkeleton';
import { usePrompts } from '../hooks/usePrompts';
import { useApp } from '../context/AppContext';

export default function Library() {
  const navigate        = useNavigate();
  const [search, setSearch]   = useState('');
  const [view,   setView]     = useState('grid'); // 'grid' | 'list'
  const { toast }             = useApp();
  const { prompts, loading, error, deletePrompt, duplicatePrompt } = usePrompts(search);

  const handleDelete = async (id) => {
    if (!confirm('Delete this prompt? All related test results will also be removed.')) return;
    try { await deletePrompt(id); }
    catch (err) { toast(err.message, 'error'); }
  };

  const handleDuplicate = async (id) => {
    try { await duplicatePrompt(id); }
    catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Prompt Library</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {prompts.length} prompt{prompts.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => navigate('/prompts/new')} className="btn-primary shrink-0">
          <Plus size={14} />
          New Prompt
        </button>
      </div>

      {/* Search + view toggle */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            className="input pl-9"
            placeholder="Search by name or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
          <ViewBtn icon={<LayoutGrid size={14} />} active={view === 'grid'} onClick={() => setView('grid')} title="Grid" />
          <ViewBtn icon={<List size={14} />}        active={view === 'list'} onClick={() => setView('list')} title="List" />
        </div>
      </div>

      {/* Content */}
      {error ? (
        <ErrorState message={error} />
      ) : loading ? (
        <div className={view === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : prompts.length === 0 ? (
        <EmptyState search={search} onNew={() => navigate('/prompts/new')} />
      ) : view === 'grid' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {prompts.map((p) => (
            <PromptCard
              key={p.id}
              prompt={p}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
            />
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden divide-y divide-zinc-800/60">
          {prompts.map((p) => <ListRow key={p.id} prompt={p} navigate={navigate} onDelete={handleDelete} onDuplicate={handleDuplicate} />)}
        </div>
      )}
    </div>
  );
}

function ViewBtn({ icon, active, onClick, title }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`p-1.5 rounded-md transition-colors ${
        active ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
      }`}
    >
      {icon}
    </button>
  );
}

function ListRow({ prompt, navigate, onDelete, onDuplicate }) {
  const tags = Array.isArray(prompt.tags) ? prompt.tags : [];
  return (
    <div className="flex items-center gap-4 px-5 py-3.5 hover:bg-zinc-800/30 transition-colors group">
      <div className="flex-1 min-w-0">
        <span
          className="text-sm font-medium text-zinc-200 hover:text-coral-400 cursor-pointer transition-colors"
          onClick={() => navigate(`/prompts/${prompt.id}`)}
        >
          {prompt.name}
        </span>
        {prompt.description && (
          <span className="ml-2 text-xs text-zinc-600 truncate">{prompt.description}</span>
        )}
      </div>
      <div className="hidden sm:flex items-center gap-1.5">
        {tags.slice(0, 3).map((t) => (
          <span key={t} className="badge bg-zinc-800 border border-zinc-700 text-zinc-400 text-[10px]">{t}</span>
        ))}
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <ActionBtn label="Test"      onClick={() => navigate(`/test?prompt_id=${prompt.id}`)} />
        <ActionBtn label="Edit"      onClick={() => navigate(`/prompts/${prompt.id}/edit`)} />
        <ActionBtn label="Duplicate" onClick={() => onDuplicate?.(prompt.id)} />
        <ActionBtn label="Delete"    className="hover:text-red-400" onClick={() => onDelete?.(prompt.id)} />
      </div>
    </div>
  );
}

function ActionBtn({ label, onClick, className = '' }) {
  return (
    <button
      onClick={onClick}
      className={`px-2 py-1 rounded-md text-[11px] text-zinc-500 hover:text-zinc-300
                  hover:bg-zinc-800 transition-all ${className}`}
    >
      {label}
    </button>
  );
}

function EmptyState({ search, onNew }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
        <Search size={20} className="text-zinc-600" />
      </div>
      <div>
        <p className="text-sm font-medium text-zinc-300">
          {search ? `No prompts matching "${search}"` : 'No prompts yet'}
        </p>
        <p className="text-xs text-zinc-600 mt-1">
          {search ? 'Try a different search term' : 'Create your first prompt to get started'}
        </p>
      </div>
      {!search && (
        <button onClick={onNew} className="btn-primary">
          <Plus size={14} /> Create Prompt
        </button>
      )}
    </div>
  );
}
