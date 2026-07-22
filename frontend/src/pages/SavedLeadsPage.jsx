import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { savedLeadApi } from '../api/client.js';
import { LEAD_STATUSES } from '../constants/categories.js';

export default function SavedLeadsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const qc = useQueryClient();

  const { data: leads, isLoading } = useQuery({
    queryKey: ['saved', statusFilter],
    queryFn: () => savedLeadApi.list(statusFilter || undefined),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => savedLeadApi.updateStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['saved'] }),
  });

  const remove = useMutation({
    mutationFn: (id) => savedLeadApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['saved'] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="font-display text-2xl font-semibold">Saved leads</h1>
        <select className="input w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {isLoading && <p className="text-ink-600">Loading…</p>}

      <div className="space-y-3">
        {leads?.map((lead) => (
          <div key={lead.id} className="card p-4 flex items-center justify-between gap-4 flex-wrap">
            <div className="min-w-0">
              <Link to={`/leads/${lead.business_id}`} className="font-medium hover:text-signal">{lead.name}</Link>
              <p className="text-xs text-ink-600">{lead.category} · Score {lead.lead_score ?? '—'}</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                className="input w-auto text-xs"
                value={lead.status}
                onChange={(e) => updateStatus.mutate({ id: lead.id, status: e.target.value })}
              >
                {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <button className="icon-btn text-coral" onClick={() => remove.mutate(lead.id)} title="Remove"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
        {!isLoading && leads?.length === 0 && (
          <div className="card p-10 text-center text-ink-600">No saved leads yet. Bookmark leads from your search results.</div>
        )}
      </div>
    </div>
  );
}
