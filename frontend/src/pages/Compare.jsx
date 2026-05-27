import { useEffect, useState } from 'react';
import { Plus, X, Play, Download, ChevronDown } from 'lucide-react';
import { api } from '../utils/api';
import MetricsCard   from '../components/MetricsCard';
import StarRating     from '../components/StarRating';
import { MODELS, DEFAULT_MODEL, DEFAULT_TEMPERATURE, DEFAULT_MAX_TOKENS } from '../utils/constants';
import { useApp } from '../context/AppContext';

const ACCENT_COLORS = [
  { border: 'border-coral-500/30',   bg: 'bg-coral-500/5',   label: 'text-coral-400',   dot: 'bg-coral-500'   },
  { border: 'border-blue-500/30',    bg: 'bg-blue-500/5',    label: 'text-blue-400',    dot: 'bg-blue-500'    },
  { border: 'border-purple-500/30',  bg: 'bg-purple-500/5',  label: 'text-purple-400',  dot: 'bg-purple-500'  },
  { border: 'border-emerald-500/30', bg: 'bg-emerald-500/5', label: 'text-emerald-400', dot: 'bg-emerald-500' },
];

export default function Compare() {
  const { toast } = useApp();

  const [allPrompts,   setAllPrompts]   = useState([]);
  const [selectedIds,  setSelectedIds]  = useState(['', '']);
  const [inputText,    setInputText]    = useState('');
  const [model,        setModel]        = useState(DEFAULT_MODEL);
  const [temperature,  setTemperature]  = useState(DEFAULT_TEMPERATURE);
  const [maxTokens,    setMaxTokens]    = useState(DEFAULT_MAX_TOKENS);
  const [running,      setRunning]      = useState(false);
  const [results,      setResults]      = useState(null);

  useEffect(() => {
    api.prompts.list().then(setAllPrompts).catch(() => {});
  }, []);

  const addSlot  = () => selectedIds.length < 4 && setSelectedIds((p) => [...p, '']);
  const removeSlot = (i) => setSelectedIds((p) => p.filter((_, idx) => idx !== i));
  const setSlot = (i, val) => setSelectedIds((p) => p.map((v, idx) => idx === i ? val : v));

  const validIds   = selectedIds.filter(Boolean);
  const canCompare = validIds.length >= 2 && inputText.trim() && !running;

  const handleRun = async () => {
    setRunning(true);
    setResults(null);
    try {
      const data = await api.compare({
        prompt_ids: validIds,
        input_text: inputText,
        temperature,
        max_tokens: maxTokens,
        model,
      });
      setResults(data);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setRunning(false);
    }
  };

  const exportResults = () => {
    if (!results) return;
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `comparison-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-zinc-100">Compare</h1>
        <p className="text-sm text-zinc-500 mt-0.5">Run the same input against multiple prompts side-by-side</p>
      </div>

      {/* Setup */}
      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        {/* Left — prompt slots + input */}
        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
                Select Prompts ({validIds.length}/4)
              </label>
              {selectedIds.length < 4 && (
                <button onClick={addSlot} className="btn-ghost text-xs py-1 px-2">
                  <Plus size={12} /> Add slot
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {selectedIds.map((id, i) => {
                const accent = ACCENT_COLORS[i];
                return (
                  <div key={i} className={`relative flex items-center gap-2 rounded-xl border p-3 ${accent.bg} ${accent.border}`}>
                    <span className={`w-2 h-2 rounded-full shrink-0 ${accent.dot}`} />
                    <select
                      className="flex-1 bg-transparent border-none text-sm text-zinc-200 outline-none cursor-pointer"
                      value={id}
                      onChange={(e) => setSlot(i, e.target.value)}
                    >
                      <option value="">— Select prompt —</option>
                      {allPrompts.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                    {selectedIds.length > 2 && (
                      <button onClick={() => removeSlot(i)} className="text-zinc-600 hover:text-zinc-300 shrink-0">
                        <X size={13} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Input */}
          <div>
            <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">
              Test Input (same for all prompts)
            </label>
            <textarea
              className="input min-h-[120px] resize-y text-sm leading-relaxed"
              placeholder="Enter the message to send to each prompt…"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>

          <button
            onClick={handleRun}
            disabled={!canCompare}
            className="btn-primary min-w-[120px]"
          >
            {running ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Running…
              </span>
            ) : (
              <><Play size={13} fill="currentColor" /> Compare</>
            )}
          </button>
        </div>

        {/* Right — params */}
        <div className="card p-4 space-y-4 h-fit">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Parameters</p>

          {/* Model */}
          <div>
            <label className="block text-xs text-zinc-500 mb-1.5">Model</label>
            <div className="relative">
              <select className="input appearance-none pr-8" value={model} onChange={(e) => setModel(e.target.value)}>
                {MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            </div>
          </div>

          {/* Temperature */}
          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs text-zinc-500">Temperature</label>
              <span className="text-xs font-mono text-zinc-300">{temperature}</span>
            </div>
            <input
              type="range" min={0} max={1} step={0.05}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none bg-zinc-700 accent-coral-500 cursor-pointer"
            />
          </div>

          {/* Max tokens */}
          <div>
            <label className="block text-xs text-zinc-500 mb-1.5">Max Tokens</label>
            <input
              type="number" className="input" min={100} max={8192}
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt(e.target.value, 10))}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-zinc-300">
              Results — <span className="text-zinc-500 font-normal">{results.input_text}</span>
            </h2>
            <button onClick={exportResults} className="btn-ghost text-xs">
              <Download size={13} /> Export JSON
            </button>
          </div>

          {/* Output grid */}
          <div className={`grid gap-4 ${results.results.length === 2 ? 'lg:grid-cols-2' : results.results.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2 xl:grid-cols-4'}`}>
            {results.results.map((r, i) => {
              const accent = ACCENT_COLORS[i];
              return (
                <div key={r.prompt_id} className={`card p-5 space-y-4 border ${accent.border} ${accent.bg}`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${accent.dot}`} />
                    <h3 className={`text-sm font-semibold ${accent.label}`}>{r.prompt_name}</h3>
                  </div>

                  {/* Output */}
                  <div className="rounded-lg bg-zinc-900/80 border border-zinc-800 p-3 max-h-64 overflow-y-auto">
                    <pre className="font-mono text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                      {r.output}
                    </pre>
                  </div>

                  {/* Mini metrics */}
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: 'Latency',    value: `${(r.latency_ms / 1000).toFixed(2)}s`         },
                      { label: 'Tokens',     value: (r.tokens_input + r.tokens_output).toLocaleString() },
                      { label: 'Cost',       value: `$${Number(r.cost_estimate).toFixed(4)}`         },
                      { label: 'Model',      value: r.model?.split('-')[1] || r.model },
                    ].map(({ label, value }) => (
                      <div key={label} className="rounded-lg bg-zinc-900 border border-zinc-800 px-3 py-2">
                        <p className="text-[10px] text-zinc-600 uppercase tracking-wider">{label}</p>
                        <p className="text-xs font-semibold text-zinc-300 tabular-nums mt-0.5">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary comparison table */}
          <div className="card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-zinc-800">
              <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Metrics Comparison</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800">
                    {['Prompt', 'Latency', 'Input Tokens', 'Output Tokens', 'Est. Cost'].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-[11px] font-medium text-zinc-500 uppercase tracking-wider whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {results.results.map((r, i) => {
                    const accent = ACCENT_COLORS[i];
                    return (
                      <tr key={r.prompt_id} className="hover:bg-zinc-800/20 transition-colors">
                        <td className="px-5 py-3">
                          <span className={`flex items-center gap-2 text-sm font-medium ${accent.label}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                            {r.prompt_name}
                          </span>
                        </td>
                        <td className="px-5 py-3 tabular-nums text-zinc-300">{(r.latency_ms / 1000).toFixed(2)}s</td>
                        <td className="px-5 py-3 tabular-nums text-zinc-400">{r.tokens_input.toLocaleString()}</td>
                        <td className="px-5 py-3 tabular-nums text-zinc-400">{r.tokens_output.toLocaleString()}</td>
                        <td className="px-5 py-3 tabular-nums text-zinc-400">${Number(r.cost_estimate).toFixed(4)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
