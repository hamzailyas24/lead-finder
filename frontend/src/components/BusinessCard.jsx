import { motion } from 'framer-motion';
import { Globe, Mail, Phone, MapPin, ExternalLink, Copy, Bookmark, Facebook, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import SignalGauge from './SignalGauge.jsx';

const TIER_BADGE = {
  'Excellent Lead': 'bg-teal-light text-teal-dark dark:bg-teal/20 dark:text-teal',
  'High Priority': 'bg-signal-light text-signal-dark dark:bg-signal/20 dark:text-signal',
  Medium: 'bg-signal-light text-signal-dark dark:bg-signal/20 dark:text-signal',
  Low: 'bg-coral-light text-coral dark:bg-coral/20 dark:text-coral',
};

function copy(text) {
  if (text) navigator.clipboard.writeText(text);
}

export default function BusinessCard({ business, onSave }) {
  const score = business.lead_score ?? business.leadScore;
  const tier = business.lead_tier ?? business.leadTier;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-ink-100 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-card p-4 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={`/leads/${business.id}`} className="font-display font-semibold text-ink-900 dark:text-ink-50 hover:text-signal truncate block">
            {business.name}
          </Link>
          <p className="text-xs uppercase tracking-wide text-ink-600 mt-0.5">{business.category}</p>
        </div>
        <SignalGauge score={score} tier={tier} />
      </div>

      <span className={`self-start text-[11px] font-medium px-2 py-0.5 rounded-full ${TIER_BADGE[tier] || 'bg-ink-100 text-ink-600'}`}>
        {tier}
      </span>

      <div className="text-sm text-ink-600 dark:text-ink-300 space-y-1">
        {business.address && (
          <div className="flex items-center gap-1.5"><MapPin size={14} /><span className="truncate">{business.address}</span></div>
        )}
        {(business.google_rating || business.reviews_count) && (
          <div className="flex items-center gap-1.5">
            <span>★ {business.google_rating ?? '—'}</span>
            <span className="text-ink-300 dark:text-ink-600">·</span>
            <span>{business.reviews_count ?? 0} reviews</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 pt-1 border-t border-ink-100 dark:border-ink-800 mt-1 flex-wrap">
        {business.website && (
          <a href={business.website} target="_blank" rel="noreferrer" className="icon-btn" title="Open website">
            <Globe size={15} />
          </a>
        )}
        {business.email && (
          <button className="icon-btn" title="Copy email" onClick={() => copy(business.email)}>
            <Mail size={15} />
          </button>
        )}
        {business.phone && (
          <button className="icon-btn" title="Copy phone" onClick={() => copy(business.phone)}>
            <Phone size={15} />
          </button>
        )}
        {business.facebook_url && (
          <a href={business.facebook_url} target="_blank" rel="noreferrer" className="icon-btn" title="Facebook"><Facebook size={15} /></a>
        )}
        {business.instagram_url && (
          <a href={business.instagram_url} target="_blank" rel="noreferrer" className="icon-btn" title="Instagram"><Instagram size={15} /></a>
        )}
        {business.latitude && (
          <a
            href={`https://www.google.com/maps?q=${business.latitude},${business.longitude}`}
            target="_blank" rel="noreferrer" className="icon-btn" title="Open in Google Maps"
          >
            <ExternalLink size={15} />
          </a>
        )}
        <button className="icon-btn ml-auto" title="Save lead" onClick={() => onSave?.(business)}>
          <Bookmark size={15} />
        </button>
      </div>
    </motion.div>
  );
}
