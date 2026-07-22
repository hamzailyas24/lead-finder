import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Mail, Phone, Globe, MapPin, Bookmark, Check, X, Sparkles } from 'lucide-react';
import { businessApi, savedLeadApi, outreachApi } from '../api/client.js';
import SignalGauge from '../components/SignalGauge.jsx';

const CHANNELS = [
  { key: 'email', label: 'Cold Email' },
  { key: 'linkedin', label: 'LinkedIn Message' },
  { key: 'whatsapp', label: 'WhatsApp Message' },
  { key: 'call_script', label: 'Call Script' },
  { key: 'follow_up_email', label: 'Follow-up Email' },
];

function Presence({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span className="text-ink-600 dark:text-ink-300">{label}</span>
      {value === null || value === undefined ? (
        <span className="text-ink-300">Unknown</span>
      ) : value ? (
        <span className="inline-flex items-center gap-1 text-teal"><Check size={14} /> Yes</span>
      ) : (
        <span className="inline-flex items-center gap-1 text-coral"><X size={14} /> No</span>
      )}
    </div>
  );
}

export default function LeadDetailsPage() {
  const { id } = useParams();
  const [channel, setChannel] = useState('email');
  const [generated, setGenerated] = useState(null);

  const { data: business, isLoading } = useQuery({ queryKey: ['business', id], queryFn: () => businessApi.get(id) });
  const saveMutation = useMutation({ mutationFn: () => savedLeadApi.save({ businessId: id }) });
  const outreachMutation = useMutation({
    mutationFn: (ch) => outreachApi.create({ businessId: id, channel: ch }),
    onSuccess: (data) => setGenerated(data),
  });

  if (isLoading || !business) return <div className="text-ink-600">Loading…</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="card p-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-600">{business.category}</p>
          <h1 className="font-display text-2xl font-semibold">{business.name}</h1>
          {business.address && <p className="flex items-center gap-1.5 text-sm text-ink-600 mt-1"><MapPin size={14} />{business.address}</p>}
          <div className="flex gap-4 mt-3 text-sm">
            {business.website && <a href={business.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-signal"><Globe size={14} />Website</a>}
            {business.email && <span className="flex items-center gap-1.5"><Mail size={14} />{business.email}</span>}
            {business.phone && <span className="flex items-center gap-1.5"><Phone size={14} />{business.phone}</span>}
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <SignalGauge score={business.lead_score} tier={business.lead_tier} size={72} />
          <button onClick={() => saveMutation.mutate()} className="btn-secondary text-xs px-3 py-1.5">
            <Bookmark size={13} /> {saveMutation.isSuccess ? 'Saved' : 'Save lead'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-display font-semibold mb-3">Digital presence</h2>
          <Presence label="Has website" value={business.has_website} />
          <Presence label="Mobile-friendly website" value={business.website_mobile_friendly} />
          <Presence label="Android app" value={business.has_android_app} />
          <Presence label="iOS app" value={business.has_ios_app} />
        </div>

        <div className="card p-5">
          <h2 className="font-display font-semibold mb-3">Why this is a good lead</h2>
          <ul className="space-y-2 text-sm text-ink-600 dark:text-ink-300">
            {(business.reasons || []).map((r, i) => (
              <li key={i} className="flex gap-2"><Sparkles size={14} className="text-signal shrink-0 mt-0.5" />{r}</li>
            ))}
            {(!business.reasons || business.reasons.length === 0) && <li>No specific factors recorded.</li>}
          </ul>
          {business.estimated_revenue && (
            <p className="mt-3 text-sm font-mono text-ink-900 dark:text-ink-50">
              Est. opportunity: ${Number(business.estimated_revenue).toLocaleString()}
            </p>
          )}
        </div>
      </div>

      <div className="card p-5">
        <h2 className="font-display font-semibold mb-3">Cold outreach</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {CHANNELS.map((c) => (
            <button key={c.key} onClick={() => { setChannel(c.key); outreachMutation.mutate(c.key); }}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                channel === c.key ? 'bg-signal text-ink-950 border-signal' : 'border-ink-200 dark:border-ink-800 text-ink-600'
              }`}>
              {c.label}
            </button>
          ))}
        </div>
        {outreachMutation.isPending && <p className="text-sm text-ink-600">Generating…</p>}
        {generated && (
          <div className="bg-ink-50 dark:bg-ink-950 rounded-lg p-4 text-sm whitespace-pre-wrap font-mono">
            {generated.subject && <p className="font-semibold mb-2">Subject: {generated.subject}</p>}
            {generated.content}
          </div>
        )}
      </div>
    </div>
  );
}
