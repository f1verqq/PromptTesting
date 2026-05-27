import { useState } from 'react';
import { Plus, X, ChevronDown, ChevronUp } from 'lucide-react';

const FIELD = ({ label, hint, children }) => (
  <div>
    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
      {label}
      {hint && <span className="ml-2 font-normal text-zinc-600">{hint}</span>}
    </label>
    {children}
  </div>
);

export default function PromptEditor({ initial = {}, onSubmit, loading = false, submitLabel = 'Save Prompt' }) {
  const [form, setForm] = useState({
    name:          initial.name          || '',
    description:   initial.description   || '',
    system_prompt: initial.system_prompt || '',
    user_template: initial.user_template || '',
    tags:          Array.isArray(initial.tags) ? initial.tags : [],
  });
  const [tagInput,    setTagInput]    = useState('');
  const [advOpen,     setAdvOpen]     = useState(false);
  const [errors,      setErrors]      = useState({});

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !form.tags.includes(tag)) {
      set('tags', [...form.tags, tag]);
    }
    setTagInput('');
  };

  const removeTag = (tag) => set('tags', form.tags.filter((t) => t !== tag));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name */}
      <FIELD label="Name *" hint="">
        <input
          className={`input ${errors.name ? 'border-red-500 focus:ring-red-500/50' : ''}`}
          placeholder="e.g. Concise summariser"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
        />
        {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
      </FIELD>

      {/* Description */}
      <FIELD label="Description" hint="optional">
        <input
          className="input"
          placeholder="What is this prompt for?"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
        />
      </FIELD>

      {/* System Prompt */}
      <FIELD label="System Prompt" hint="optional — Claude's persona and instructions">
        <textarea
          className="input min-h-[120px] resize-y font-mono text-xs leading-relaxed"
          placeholder="You are a helpful assistant that..."
          value={form.system_prompt}
          onChange={(e) => set('system_prompt', e.target.value)}
        />
      </FIELD>

      {/* User Template */}
      <FIELD label="User Template" hint="optional — use {{variable}} for dynamic inputs">
        <textarea
          className="input min-h-[80px] resize-y font-mono text-xs leading-relaxed"
          placeholder="Summarise the following text in {{tone}} tone:\n\n{{text}}"
          value={form.user_template}
          onChange={(e) => set('user_template', e.target.value)}
        />
      </FIELD>

      {/* Tags */}
      <FIELD label="Tags" hint="optional">
        <div className="flex gap-2">
          <input
            className="input flex-1"
            placeholder="Add tag and press Enter"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
          />
          <button type="button" onClick={addTag} className="btn-ghost px-3">
            <Plus size={14} />
          </button>
        </div>
        {form.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {form.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md
                           bg-zinc-800 border border-zinc-700 text-xs text-zinc-300"
              >
                {tag}
                <button type="button" onClick={() => removeTag(tag)} className="text-zinc-500 hover:text-zinc-300">
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        )}
      </FIELD>

      {/* Submit */}
      <div className="flex items-center gap-3 pt-2 border-t border-zinc-800">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving…
            </span>
          ) : submitLabel}
        </button>
      </div>
    </form>
  );
}
