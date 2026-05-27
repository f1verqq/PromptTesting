export function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3 animate-pulse">
      <div className="h-4 bg-zinc-800 rounded-md w-3/5" />
      <div className="h-3 bg-zinc-800/70 rounded-md w-4/5" />
      <div className="h-3 bg-zinc-800/70 rounded-md w-2/5" />
      <div className="flex gap-2 pt-1">
        <div className="h-5 w-12 bg-zinc-800 rounded-md" />
        <div className="h-5 w-16 bg-zinc-800 rounded-md" />
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {[140, 80, 60, 60, 60, 80, 80, 40].map((w, i) => (
        <td key={i} className="px-4 py-3">
          <div className={`h-3 bg-zinc-800 rounded-md`} style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64 text-zinc-600">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-zinc-700 border-t-coral-500 rounded-full animate-spin" />
        <span className="text-sm">Loading…</span>
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
      <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
        <span className="text-red-400 text-lg">!</span>
      </div>
      <div>
        <p className="text-sm font-medium text-zinc-300">Something went wrong</p>
        <p className="text-xs text-zinc-500 mt-1">{message}</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost text-xs">Retry</button>
      )}
    </div>
  );
}
