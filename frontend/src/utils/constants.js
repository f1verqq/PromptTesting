export const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const MODELS = [
  { id: 'claude-sonnet-4-6',         label: 'Claude Sonnet 4.6',  tier: 'balanced' },
  { id: 'claude-opus-4-7',           label: 'Claude Opus 4.7',    tier: 'powerful' },
  { id: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5',   tier: 'fast'     },
];

export const DEFAULT_MODEL       = 'claude-sonnet-4-6';
export const DEFAULT_TEMPERATURE = 0.7;
export const DEFAULT_MAX_TOKENS  = 1000;

export const TAG_COLORS = [
  'bg-blue-500/15 text-blue-400 border-blue-500/20',
  'bg-purple-500/15 text-purple-400 border-purple-500/20',
  'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  'bg-amber-500/15 text-amber-400 border-amber-500/20',
  'bg-rose-500/15 text-rose-400 border-rose-500/20',
  'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
];

// Deterministic color index from tag string
export function tagColor(tag) {
  let hash = 0;
  for (const ch of tag) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffff;
  return TAG_COLORS[hash % TAG_COLORS.length];
}

export const QUALITY_LABELS = {
  1: { label: 'Poor',      color: 'text-red-400'    },
  2: { label: 'Fair',      color: 'text-orange-400' },
  3: { label: 'Good',      color: 'text-amber-400'  },
  4: { label: 'Great',     color: 'text-emerald-400'},
  5: { label: 'Excellent', color: 'text-emerald-400'},
};
