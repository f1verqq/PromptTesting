import { Zap, Timer, Coins, Hash } from 'lucide-react';

function Metric({ icon, label, value, sub, highlight = false }) {
  return (
    <div className={`flex flex-col gap-1 p-4 rounded-xl border transition-colors
      ${highlight
        ? 'bg-coral-500/8 border-coral-500/25'
        : 'bg-zinc-900 border-zinc-800'
      }`}
    >
      <div className="flex items-center gap-2 text-zinc-500">
        {icon}
        <span className="text-[11px] font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-xl font-semibold tabular-nums ${highlight ? 'text-coral-400' : 'text-zinc-100'}`}>
        {value}
      </p>
      {sub && <p className="text-[11px] text-zinc-600">{sub}</p>}
    </div>
  );
}

export default function MetricsCard({ latency_ms, tokens_input, tokens_output, cost_estimate, model }) {
  if (!latency_ms && !tokens_input) return null;

  const totalTokens = (tokens_input || 0) + (tokens_output || 0);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in">
      <Metric
        icon={<Timer size={13} />}
        label="Latency"
        value={latency_ms ? `${(latency_ms / 1000).toFixed(2)}s` : '—'}
        sub="end-to-end"
        highlight
      />
      <Metric
        icon={<Hash size={13} />}
        label="Tokens In"
        value={tokens_input?.toLocaleString() ?? '—'}
        sub="input"
      />
      <Metric
        icon={<Hash size={13} />}
        label="Tokens Out"
        value={tokens_output?.toLocaleString() ?? '—'}
        sub="output"
      />
      <Metric
        icon={<Coins size={13} />}
        label="Est. Cost"
        value={cost_estimate != null ? `$${Number(cost_estimate).toFixed(4)}` : '—'}
        sub={model || ''}
      />
    </div>
  );
}
