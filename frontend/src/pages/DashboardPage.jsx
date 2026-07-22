import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/client.js';

function StatCard({ label, value }) {
  return (
    <div className="card p-5">
      <p className="text-xs uppercase tracking-wide text-ink-600">{label}</p>
      <p className="font-display text-3xl font-semibold mt-1">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.get });

  if (isLoading || !data) return <div className="text-ink-600">Loading…</div>;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total leads" value={data.totalLeads} />
        <StatCard label="Average score" value={data.averageScore} />
        <StatCard label="Saved leads" value={data.savedLeadsCount} />
        <StatCard label="Top industries" value={data.topIndustries.length} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-display font-semibold mb-3">Top industries</h2>
          <div className="space-y-2">
            {data.topIndustries.map((ind) => (
              <div key={ind.category} className="flex items-center justify-between text-sm">
                <span>{ind.category}</span>
                <span className="font-mono text-ink-600">{ind.count} · avg {ind.avg_score}</span>
              </div>
            ))}
            {data.topIndustries.length === 0 && <p className="text-sm text-ink-600">Run a search to see industry breakdowns.</p>}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-display font-semibold mb-3">Recent searches</h2>
          <div className="space-y-2">
            {data.recentSearches.map((s) => (
              <Link key={s.id} to={`/results/${s.id}`} className="flex items-center justify-between text-sm hover:text-signal">
                <span>{s.city}, {s.country}</span>
                <span className="font-mono text-ink-600">{s.result_count} leads</span>
              </Link>
            ))}
            {data.recentSearches.length === 0 && <p className="text-sm text-ink-600">No searches yet.</p>}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="font-display font-semibold mb-3">Export history</h2>
        <div className="space-y-2">
          {data.exportHistory.map((e) => (
            <div key={e.id} className="flex items-center justify-between text-sm">
              <span className="uppercase font-mono">{e.format}</span>
              <span className="text-ink-600">{e.record_count} records</span>
              <span className="text-ink-300 text-xs">{new Date(e.created_at).toLocaleString()}</span>
            </div>
          ))}
          {data.exportHistory.length === 0 && <p className="text-sm text-ink-600">No exports yet.</p>}
        </div>
      </div>
    </div>
  );
}
