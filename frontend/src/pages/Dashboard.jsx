import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, Library, Plus, ArrowRight, TrendingUp, Clock, Coins, Star } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { api } from '../utils/api';
import { PageLoader, ErrorState } from '../components/LoadingSkeleton';
import { QUALITY_LABELS } from '../utils/constants';

function StatCard({ icon, label, value, sub, trend }) {
  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="stat-label">{label}</span>
        <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-500">
          {icon}
        </div>
      </div>
      <div>
        <p className="stat-value">{value}</p>
        {sub && <p className="text-xs text-zinc-600 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function QuickAction({ icon, label, desc, to, accent = false }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(to)}
      className={`flex items-center gap-4 p-4 rounded-xl border text-left w-full
        transition-all duration-150 group
        ${accent
          ? 'bg-coral-500/8 border-coral-500/20 hover:bg-coral-500/15 hover:border-coral-500/30'
          : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50'
        }`}
    >
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0
        ${accent ? 'bg-coral-500/20 text-coral-400' : 'bg-zinc-800 text-zinc-400'}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className={`text-sm font-medium ${accent ? 'text-coral-300' : 'text-zinc-200'}`}>{label}</p>
        <p className="text-xs text-zinc-500 truncate">{desc}</p>
      </div>
      <ArrowRight size={14} className="ml-auto text-zinc-700 group-hover:text-zinc-400 transition-colors shrink-0" />
    </button>
  );
}

export default function Dashboard() {
  const navigate    = useNavigate();
  const [stats,     setStats]     = useState(null);
  const [recentTests, setRecent]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [promptsData, testsData] = await Promise.all([
          api.prompts.list(),
          api.tests.list({ limit: 8, sort: 'created_at', order: 'desc' }),
        ]);

        const tests = testsData.tests || [];

        const avgLatency = tests.length
          ? (tests.reduce((s, t) => s + (t.latency_ms || 0), 0) / tests.length / 1000).toFixed(2)
          : null;

        const ratedTests = tests.filter((t) => t.quality_score);
        const avgQuality = ratedTests.length
          ? (ratedTests.reduce((s, t) => s + t.quality_score, 0) / ratedTests.length).toFixed(1)
          : null;

        setStats({
          prompts:    promptsData.length,
          tests:      testsData.total,
          avgLatency,
          avgQuality,
        });
        setRecent(tests.slice(0, 5));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="p-8"><PageLoader /></div>;
  if (error)   return <div className="p-8"><ErrorState message={error} /></div>;

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-zinc-100">Dashboard</h1>
        <p className="text-sm text-zinc-500 mt-1">Your prompt testing overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Library size={15} />}     label="Prompts"     value={stats.prompts}           sub="in library" />
        <StatCard icon={<FlaskConical size={15} />} label="Tests Run"   value={stats.tests}             sub="total" />
        <StatCard icon={<Clock size={15} />}        label="Avg Latency" value={stats.avgLatency ? `${stats.avgLatency}s` : '—'} sub="last 8 tests" />
        <StatCard icon={<Star size={15} />}         label="Avg Quality" value={stats.avgQuality ? `${stats.avgQuality}/5` : '—'} sub="rated tests" />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <QuickAction accent icon={<FlaskConical size={16} />} label="Run a Test" desc="Stream a response in real-time" to="/test" />
          <QuickAction icon={<Plus size={16} />}      label="New Prompt"    desc="Add to your library"        to="/prompts/new" />
          <QuickAction icon={<Library size={16} />}   label="Browse Library" desc="View all saved prompts"   to="/library" />
        </div>
      </div>

      {/* Recent Tests */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Recent Tests</h2>
          <button onClick={() => navigate('/results')} className="text-xs text-coral-400 hover:text-coral-300 transition-colors flex items-center gap-1">
            View all <ArrowRight size={11} />
          </button>
        </div>

        {recentTests.length === 0 ? (
          <div className="card flex items-center justify-center h-32">
            <p className="text-sm text-zinc-600">No tests yet — run your first one!</p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-zinc-800/60">
                {recentTests.map((t) => {
                  const quality = QUALITY_LABELS[t.quality_score];
                  return (
                    <tr key={t.id} className="group hover:bg-zinc-800/30 transition-colors cursor-pointer"
                        onClick={() => navigate('/results')}>
                      <td className="px-4 py-3">
                        <p className="text-zinc-300 font-medium text-xs truncate max-w-[160px]">
                          {t.prompt_name || <span className="text-zinc-600 italic">ad-hoc</span>}
                        </p>
                        <p className="text-[11px] text-zinc-600 font-mono truncate max-w-[160px] mt-0.5">
                          {t.input_text?.slice(0, 50)}…
                        </p>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className="badge bg-zinc-800 border border-zinc-700 text-zinc-400 text-[10px]">
                          {t.model?.replace('claude-', '').split('-')[0]}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell tabular-nums text-xs text-zinc-500">
                        {t.latency_ms ? `${(t.latency_ms / 1000).toFixed(2)}s` : '—'}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        {quality
                          ? <span className={`text-xs font-medium ${quality.color}`}>{quality.label}</span>
                          : <span className="text-xs text-zinc-700">unrated</span>
                        }
                      </td>
                      <td className="px-4 py-3 text-right text-[11px] text-zinc-600 whitespace-nowrap">
                        {formatDistanceToNow(new Date(t.created_at), { addSuffix: true })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
