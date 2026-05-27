import { useEffect, useRef } from 'react';
import { Copy, CheckCheck } from 'lucide-react';
import { useState } from 'react';

export default function OutputDisplay({ text = '', streaming = false, placeholder = 'Output will appear here…' }) {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);

  // Auto-scroll while streaming
  useEffect(() => {
    if (streaming && ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  }, [text, streaming]);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const isEmpty = !text;

  return (
    <div className="relative group">
      {/* Copy button */}
      {!isEmpty && (
        <button
          onClick={copy}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-md
                     bg-zinc-800 border border-zinc-700 text-zinc-400
                     hover:text-zinc-100 opacity-0 group-hover:opacity-100
                     transition-all duration-150"
          title="Copy to clipboard"
        >
          {copied ? <CheckCheck size={13} className="text-emerald-400" /> : <Copy size={13} />}
        </button>
      )}

      <div
        ref={ref}
        className={`
          min-h-[180px] max-h-[480px] overflow-y-auto
          rounded-xl border bg-zinc-900/80 px-5 py-4
          font-mono text-sm leading-relaxed text-zinc-200
          transition-colors duration-200
          ${streaming ? 'border-coral-500/40 shadow-glow-sm' : 'border-zinc-800'}
          ${isEmpty ? 'flex items-center justify-center' : ''}
        `}
      >
        {isEmpty ? (
          <p className="text-zinc-600 text-sm font-sans font-normal">{placeholder}</p>
        ) : (
          <pre className={`whitespace-pre-wrap break-words ${streaming ? 'cursor-blink' : ''}`}>
            {text}
          </pre>
        )}
      </div>

      {/* Streaming indicator */}
      {streaming && (
        <div className="flex items-center gap-2 mt-2 text-xs text-coral-400">
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1 h-1 rounded-full bg-coral-500 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </span>
          Streaming…
        </div>
      )}
    </div>
  );
}
