import { useState, useCallback } from 'react';
import { Download, Search, Trash2, RefreshCw, Filter } from 'lucide-react';
import { useTests } from '../hooks/useTests';
import ResultsTable from '../components/ResultsTable';
import { SkeletonRow, ErrorState } from '../components/LoadingSkeleton';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';
import { MODELS } from '../utils/constants';

export default function Results() {
  const { toast }      = useApp();
  const [search,  setSearch]  = useState('');
  const [model,   setModel]   = useState('');
  const [sort,    setSort]    = useState('created_at');
  const [order,   setOrder]   = useState('desc');

  const filters = { search: search || undefined, model: model || undefined, sort, order, limit: 50 };
  const { tests, total, loading, error, fetchTests, deleteTest, rateTest } = useTests(filters);

  const handleDelete = async (id) => {
    if (!confirm('Delete this test result?')) return;
    try { await deleteTest(id); }
    catch (err) { toast(err.message, 'error'); }
  };

  const handleRate = async (id, score) => {
    try { await rateTest(id, score, ''); }
    catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Results</h1>
          <p className="text-sm text-zinc-500 mt-0.5">{total} test{total !== 1 ? 's' : ''} total</p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={fetchTests} className="btn-ghost" title="Refresh">
            <RefreshCw size={14} />
          </button>
          <a href={api.tests.exportJson()} download className="btn-ghost text-xs">
            <Download size={13} />
            JSON
          </a>
          <a href={api.tests.exportCsv()} download className="btn-ghost text-xs">
            <Download size={13} />
            CSV
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            className="input pl-8 w-56 text-xs"
            placeholder="Search input or output…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Model filter */}
        <select
          className="input text-xs w-44"
          value={model}
          onChange={(e) => setModel(e.target.value)}
        >
          <option value="">All models</option>
          {MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>

        {/* Sort */}
        <select
          className="input text-xs w-40"
          value={`${sort}_${order}`}
          onChange={(e) => {
            const parts = e.target.value.split('_');
            const o = parts.pop();
            setSort(parts.join('_'));
            setOrder(o);
          }}
        >
          <option value="created_at_desc">Newest first</option>
          <option value="created_at_asc">Oldest first</option>
          <option value="latency_ms_asc">Fastest first</option>
          <option value="latency_ms_desc">Slowest first</option>
          <option value="quality_score_desc">Highest rated</option>
          <option value="cost_estimate_asc">Cheapest first</option>
        </select>
      </div>

      {/* Table */}
      {error ? (
        <ErrorState message={error} onRetry={fetchTests} />
      ) : loading ? (
        <div className="card overflow-hidden">
          <table className="w-full">
            <tbody className="divide-y divide-zinc-800/60">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
            </tbody>
          </table>
        </div>
      ) : (
        <ResultsTable tests={tests} onDelete={handleDelete} onRate={handleRate} />
      )}
    </div>
  );
}
