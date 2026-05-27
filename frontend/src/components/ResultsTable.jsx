import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Trash2, ExternalLink } from 'lucide-react';
import StarRating from './StarRating';
import { QUALITY_LABELS } from '../utils/constants';

export default function ResultsTable({ tests, onDelete, onRate }) {
  const navigate = useNavigate();

  if (!tests.length) {
    return (
      <div className="card flex items-center justify-center h-40">
        <p className="text-sm text-zinc-500">No test results yet.</p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800">
              {['Prompt', 'Model', 'Latency', 'Tokens', 'Cost', 'Quality', 'Date', ''].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-[11px] font-medium text-zinc-500 uppercase tracking-wider whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {tests.map((test) => (
              <Row key={test.id} test={test} onDelete={onDelete} onRate={onRate} navigate={navigate} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Row({ test, onDelete, onRate, navigate }) {
  const totalTokens = (test.tokens_input || 0) + (test.tokens_output || 0);
  const quality = QUALITY_LABELS[test.quality_score];

  return (
    <tr className="group hover:bg-zinc-800/30 transition-colors">
      <td className="px-4 py-3 max-w-[160px]">
        <span className="text-zinc-300 font-medium truncate block">
          {test.prompt_name || <span className="text-zinc-600 italic">ad-hoc</span>}
        </span>
        <span className="text-[11px] text-zinc-600 font-mono truncate block">
          {test.input_text?.slice(0, 40)}{test.input_text?.length > 40 ? '…' : ''}
        </span>
      </td>

      <td className="px-4 py-3 whitespace-nowrap">
        <span className="badge bg-zinc-800 text-zinc-400 border-zinc-700 text-[10px]">
          {test.model?.replace('claude-', '').replace('-20', ' ·') || '—'}
        </span>
      </td>

      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-zinc-400 text-xs">
        {test.latency_ms ? `${(test.latency_ms / 1000).toFixed(2)}s` : '—'}
      </td>

      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-zinc-400 text-xs">
        {totalTokens ? totalTokens.toLocaleString() : '—'}
      </td>

      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-zinc-400 text-xs">
        {test.cost_estimate != null ? `$${Number(test.cost_estimate).toFixed(4)}` : '—'}
      </td>

      <td className="px-4 py-3">
        {onRate ? (
          <StarRating
            value={test.quality_score || 0}
            onChange={(score) => onRate(test.id, score)}
            size={13}
          />
        ) : (
          <span className={`text-xs font-medium ${quality?.color || 'text-zinc-600'}`}>
            {quality?.label || '—'}
          </span>
        )}
      </td>

      <td className="px-4 py-3 whitespace-nowrap text-xs text-zinc-600">
        {formatDistanceToNow(new Date(test.created_at), { addSuffix: true })}
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            title="View details"
            onClick={() => navigate(`/results/${test.id}`)}
            className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-all"
          >
            <ExternalLink size={13} />
          </button>
          <button
            title="Delete"
            onClick={() => onDelete?.(test.id)}
            className="p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}
