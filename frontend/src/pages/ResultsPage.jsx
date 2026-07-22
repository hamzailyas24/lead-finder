import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { searchApi, savedLeadApi, exportApi } from '../api/client.js';
import BusinessCard from '../components/BusinessCard.jsx';
import CardSkeleton from '../components/CardSkeleton.jsx';

export default function ResultsPage() {
  const { searchId } = useParams();
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('score');
  const pageSize = 12;

  const { data, isLoading, error } = useQuery({
    queryKey: ['results', searchId, page, sortBy],
    queryFn: () => searchApi.results(searchId, { page, pageSize, sortBy }),
  });

  const saveMutation = useMutation({ mutationFn: (business) => savedLeadApi.save({ businessId: business.id }) });

  const downloadExport = async (format) => {
    if (!data?.businesses?.length) return;
    const res = await exportApi.create({ businessIds: data.businesses.map((b) => b.id), searchId, format });
    const url = URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Results</h1>
          <p className="text-ink-600 dark:text-ink-300 text-sm">{data?.total ?? '…'} businesses found, ranked by lead score</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="input w-auto" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="score">Sort: Lead score</option>
            <option value="rating">Sort: Rating</option>
            <option value="reviews">Sort: Reviews</option>
            <option value="name">Sort: Name</option>
          </select>
          {['csv', 'xlsx', 'pdf', 'json'].map((fmt) => (
            <button key={fmt} onClick={() => downloadExport(fmt)} className="btn-secondary text-xs px-2.5 py-1.5" title={`Export ${fmt.toUpperCase()}`}>
              <Download size={13} /> {fmt.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-coral text-sm mb-4">Couldn't load results. {error.response?.data?.error?.message}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
          : data?.businesses.map((b) => <BusinessCard key={b.id} business={b} onSave={saveMutation.mutate} />)}
      </div>

      {!isLoading && data?.businesses.length === 0 && (
        <div className="card p-10 text-center text-ink-600">
          No businesses matched. Try widening the radius or removing filters.
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <button className="icon-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft size={18} /></button>
          <span className="text-sm font-mono">{page} / {totalPages}</span>
          <button className="icon-btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}><ChevronRight size={18} /></button>
        </div>
      )}
    </div>
  );
}
