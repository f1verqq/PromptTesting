import { useNavigate } from 'react-router-dom';
import { FlaskConical, Pencil, Copy, Trash2, Clock, Tag } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { tagColor } from '../utils/constants';

export default function PromptCard({ prompt, onDelete, onDuplicate }) {
  const navigate = useNavigate();
  const tags = Array.isArray(prompt.tags) ? prompt.tags : [];

  return (
    <article className="card-hover group flex flex-col p-5 gap-3 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3
            className="text-sm font-semibold text-zinc-100 leading-snug cursor-pointer
                       hover:text-coral-400 transition-colors truncate"
            onClick={() => navigate(`/prompts/${prompt.id}`)}
          >
            {prompt.name}
          </h3>
          {prompt.description && (
            <p className="mt-1 text-xs text-zinc-500 line-clamp-2 leading-relaxed">
              {prompt.description}
            </p>
          )}
        </div>
      </div>

      {/* System prompt preview */}
      {prompt.system_prompt && (
        <div className="rounded-lg bg-zinc-800/50 border border-zinc-800 px-3 py-2">
          <p className="text-xs font-mono text-zinc-400 line-clamp-2 leading-relaxed">
            {prompt.system_prompt}
          </p>
        </div>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className={`badge border text-[10px] px-1.5 py-px ${tagColor(tag)}`}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer: date + actions */}
      <div className="flex items-center justify-between mt-auto pt-1 border-t border-zinc-800/60">
        <span className="flex items-center gap-1.5 text-[11px] text-zinc-600">
          <Clock size={10} />
          {formatDistanceToNow(new Date(prompt.created_at), { addSuffix: true })}
        </span>

        {/* Action buttons — visible on hover */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <ActionBtn
            icon={<FlaskConical size={13} />}
            title="Test this prompt"
            onClick={() => navigate(`/test?prompt_id=${prompt.id}`)}
          />
          <ActionBtn
            icon={<Pencil size={13} />}
            title="Edit"
            onClick={() => navigate(`/prompts/${prompt.id}/edit`)}
          />
          <ActionBtn
            icon={<Copy size={13} />}
            title="Duplicate"
            onClick={() => onDuplicate?.(prompt.id)}
          />
          <ActionBtn
            icon={<Trash2 size={13} />}
            title="Delete"
            className="hover:text-red-400 hover:bg-red-500/10"
            onClick={() => onDelete?.(prompt.id)}
          />
        </div>
      </div>
    </article>
  );
}

function ActionBtn({ icon, title, onClick, className = '' }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`p-1.5 rounded-md text-zinc-500 hover:text-zinc-300
                  hover:bg-zinc-800 transition-all duration-100 ${className}`}
    >
      {icon}
    </button>
  );
}
