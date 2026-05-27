import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play, Square, Save, ChevronDown, Sliders, Info } from 'lucide-react';
import OutputDisplay from '../components/OutputDisplay';
import MetricsCard   from '../components/MetricsCard';
import StarRating     from '../components/StarRating';
import { streamTest, api } from '../utils/api';
import { MODELS, DEFAULT_MODEL, DEFAULT_TEMPERATURE, DEFAULT_MAX_TOKENS } from '../utils/constants';
import { useApp } from '../context/AppContext';

const SECTION = ({ label, children }) => (
  <div>
    <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">{label}</label>
    {children}
  </div>
);

export default function TestRunner() {
  const [searchParams] = useSearchParams();
  const { toast }      = useApp();

  // Config
  const [prompts,      setPrompts]      = useState([]);
  const [selectedId,   setSelectedId]   = useState(searchParams.get('prompt_id') || '');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [inputText,    setInputText]    = useState('');
  const [model,        setModel]        = useState(DEFAULT_MODEL);
  const [temperature,  setTemperature]  = useState(DEFAULT_TEMPERATURE);
  const [maxTokens,    setMaxTokens]    = useState(DEFAULT_MAX_TOKENS);
  const [paramsOpen,   setParamsOpen]   = useState(false);

  // State
  const [streaming,    setStreaming]    = useState(false);
  const [output,       setOutput]       = useState('');
  const [metrics,      setMetrics]      = useState(null);
  const [testId,       setTestId]       = useState(null);
  const [quality,      setQuality]      = useState(0);
  const [notes,        setNotes]        = useState('');
  const [saved,        setSaved]        = useState(false);
  const stopRef = useRef(null);

  // Load prompts + prefill system prompt when one is selected
  useEffect(() => {
    api.prompts.list().then(setPrompts).catch(() => {});
  }, []);

  useEffect(() => {
    const p = prompts.find((x) => x.id === selectedId);
    if (p) setSystemPrompt(p.system_prompt || '');
  }, [selectedId, prompts]);

  const canRun = inputText.trim().length > 0 && !streaming;

  const handleRun = () => {
    setOutput('');
    setMetrics(null);
    setTestId(null);
    setQuality(0);
    setNotes('');
    setSaved(false);
    setStreaming(true);

    const abort = streamTest(
      {
        prompt_id:     selectedId || undefined,
        input_text:    inputText,
        system_prompt: systemPrompt || undefined,
        temperature,
        max_tokens:    maxTokens,
        model,
      },
      {
        onToken:    (text) => setOutput((prev) => prev + text),
        onComplete: (data) => {
          setMetrics(data);
          setTestId(data.test_id);
          setStreaming(false);
        },
        onError: (err) => {
          toast(err.message, 'error');
          setStreaming(false);
        },
      }
    );

    stopRef.current = abort;
  };

  const handleStop = () => {
    stopRef.current?.();
    setStreaming(false);
  };

  const handleSaveRating = async () => {
    if (!testId || !quality) return;
    try {
      await api.tests.rate(testId, { quality_score: quality, notes });
      setSaved(true);
      toast('Rating saved');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-zinc-100">Test Runner</h1>
        <p className="text-sm text-zinc-500 mt-0.5">Stream a response and evaluate quality</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left — input + output */}
        <div className="space-y-5">
          {/* System prompt */}
          <SECTION label="System Prompt">
            <textarea
              className="input min-h-[90px] resize-y font-mono text-xs leading-relaxed"
              placeholder="You are a helpful assistant… (optional)"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              disabled={!!selectedId}
            />
            {selectedId && (
              <p className="mt-1.5 text-[11px] text-zinc-600 flex items-center gap-1">
                <Info size={10} /> Loaded from selected prompt — edit the prompt to change this
              </p>
            )}
          </SECTION>

          {/* User input */}
          <SECTION label="User Message *">
            <textarea
              className="input min-h-[120px] resize-y text-sm leading-relaxed"
              placeholder="Enter your test message here…"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </SECTION>

          {/* Run button */}
          <div className="flex items-center gap-3">
            {streaming ? (
              <button onClick={handleStop} className="btn-primary bg-red-600 hover:bg-red-700">
                <Square size={13} fill="currentColor" />
                Stop
              </button>
            ) : (
              <button onClick={handleRun} disabled={!canRun} className="btn-primary min-w-[100px]">
                <Play size={13} fill="currentColor" />
                Run
              </button>
            )}
            {streaming && (
              <span className="text-xs text-zinc-500 animate-pulse-slow">Generating…</span>
            )}
          </div>

          {/* Output */}
          <SECTION label="Output">
            <OutputDisplay text={output} streaming={streaming} />
          </SECTION>

          {/* Metrics */}
          {metrics && <MetricsCard {...metrics} />}

          {/* Rating — shown after a test completes */}
          {testId && !streaming && (
            <div className="card p-5 space-y-4 animate-fade-in">
              <p className="text-sm font-medium text-zinc-300">Rate this output</p>
              <div className="flex items-center gap-3">
                <StarRating value={quality} onChange={setQuality} size={20} />
                {quality > 0 && (
                  <span className="text-xs text-zinc-500">
                    {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][quality]}
                  </span>
                )}
              </div>
              <textarea
                className="input text-xs min-h-[60px] resize-none"
                placeholder="Optional notes about this result…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <button
                onClick={handleSaveRating}
                disabled={!quality || saved}
                className="btn-primary"
              >
                {saved ? '✓ Saved' : <><Save size={13} /> Save Rating</>}
              </button>
            </div>
          )}
        </div>

        {/* Right — config panel */}
        <div className="space-y-4 lg:sticky lg:top-6">
          {/* Prompt selector */}
          <div className="card p-4 space-y-4">
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Prompt</p>

            <div className="relative">
              <select
                className="input appearance-none pr-8 cursor-pointer"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                <option value="">— Ad-hoc (no prompt) —</option>
                {prompts.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            </div>

            {/* Model */}
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5">Model</label>
              <div className="relative">
                <select
                  className="input appearance-none pr-8 cursor-pointer"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  {MODELS.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Parameters */}
          <div className="card overflow-hidden">
            <button
              onClick={() => setParamsOpen((v) => !v)}
              className="flex items-center justify-between w-full px-4 py-3.5 text-left"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-zinc-400 uppercase tracking-wider">
                <Sliders size={12} />
                Parameters
              </span>
              <ChevronDown
                size={13}
                className={`text-zinc-600 transition-transform ${paramsOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {paramsOpen && (
              <div className="px-4 pb-4 space-y-4 border-t border-zinc-800 pt-4">
                {/* Temperature */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs text-zinc-500">Temperature</label>
                    <span className="text-xs font-mono text-zinc-300 tabular-nums">{temperature}</span>
                  </div>
                  <input
                    type="range"
                    min={0} max={1} step={0.05}
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full h-1.5 rounded-full appearance-none bg-zinc-700
                               accent-coral-500 cursor-pointer"
                  />
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-zinc-700">Precise</span>
                    <span className="text-[10px] text-zinc-700">Creative</span>
                  </div>
                </div>

                {/* Max tokens */}
                <div>
                  <label className="block text-xs text-zinc-500 mb-1.5">Max Tokens</label>
                  <input
                    type="number"
                    className="input"
                    min={100}
                    max={8192}
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(parseInt(e.target.value, 10))}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
