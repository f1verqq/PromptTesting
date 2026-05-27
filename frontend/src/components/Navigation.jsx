import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Library, FlaskConical, ClipboardList,
  GitCompare, Plus, Menu, X, Beaker, ExternalLink
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/',        icon: LayoutDashboard, label: 'Dashboard'  },
  { to: '/library', icon: Library,         label: 'Library'    },
  { to: '/test',    icon: FlaskConical,    label: 'Test Runner'},
  { to: '/results', icon: ClipboardList,   label: 'Results'    },
  { to: '/compare', icon: GitCompare,      label: 'Compare'    },
];

export default function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-100"
        onClick={() => setMobileOpen((v) => !v)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Overlay on mobile */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          flex flex-col w-60 bg-zinc-950 border-r border-zinc-800/60
          transition-transform duration-200
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-zinc-800/60 shrink-0">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-coral-500/15 border border-coral-500/30">
            <Beaker size={16} className="text-coral-400" />
          </div>
          <div>
            <span className="text-sm font-semibold text-zinc-100">PromptLab</span>
            <span className="block text-[10px] text-zinc-600 -mt-0.5 font-medium tracking-widest uppercase">
              v1.0
            </span>
          </div>
        </div>

        {/* Quick action */}
        <div className="px-3 pt-4 pb-2">
          <NavLink
            to="/prompts/new"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg
              bg-coral-500/10 border border-coral-500/20 text-coral-400
              hover:bg-coral-500/20 hover:text-coral-300 hover:border-coral-500/30
              text-sm font-medium transition-all duration-150"
          >
            <Plus size={15} />
            New Prompt
          </NavLink>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                 transition-all duration-150 group
                 ${isActive
                   ? 'bg-zinc-800 text-zinc-100'
                   : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'
                 }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={16}
                    className={isActive ? 'text-coral-400' : 'text-zinc-600 group-hover:text-zinc-400 transition-colors'}
                  />
                  {label}
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-coral-500" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-zinc-800/60 shrink-0">
          <a
            href="https://docs.anthropic.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
          >
            <ExternalLink size={11} />
            Anthropic Docs
          </a>
          <p className="mt-1.5 text-[10px] text-zinc-700">
            Built for portfolio · Claude API
          </p>
        </div>
      </aside>
    </>
  );
}
