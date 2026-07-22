import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, Loader2 } from 'lucide-react';
import { CATEGORIES } from '../constants/categories.js';
import { searchApi } from '../api/client.js';

const PRESETS = ['Restaurants', 'Cafes', 'Clinics', 'Gyms', 'Real Estate Agencies', 'Hotels', 'Beauty Salons', 'Law Firms'];

export default function SearchPage() {
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [radius, setRadius] = useState(5000);
  const [categories, setCategories] = useState(['Restaurants']);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const toggleCategory = (cat) => {
    setCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!country || !city || categories.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const result = await searchApi.run({ country, city, radiusMeters: radius, categories, filters });
      navigate(`/results/${result.search.id}`);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Search failed. Try a smaller radius or fewer categories.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-semibold mb-1">Find your next lead</h1>
      <p className="text-ink-600 dark:text-ink-300 mb-6">Enter a location and the business types you want to target.</p>

      <form onSubmit={submit} className="card p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Country</label>
            <input className="input" placeholder="United Arab Emirates" value={country} onChange={(e) => setCountry(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">City</label>
            <input className="input" placeholder="Dubai" value={city} onChange={(e) => setCity(e.target.value)} required />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1 flex justify-between">
            <span>Search radius</span>
            <span className="font-mono text-ink-600">{(radius / 1000).toFixed(1)} km</span>
          </label>
          <input type="range" min={500} max={20000} step={500} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-signal" />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Categories ({categories.length} selected)</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {PRESETS.map((cat) => (
              <button type="button" key={cat} onClick={() => toggleCategory(cat)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  categories.includes(cat) ? 'bg-signal text-ink-950 border-signal' : 'border-ink-200 dark:border-ink-800 text-ink-600'
                }`}>
                {cat}
              </button>
            ))}
          </div>
          <details className="text-sm">
            <summary className="cursor-pointer text-ink-600 hover:text-signal">Browse all {CATEGORIES.length} categories</summary>
            <div className="flex flex-wrap gap-2 mt-2 max-h-40 overflow-y-auto pr-1">
              {CATEGORIES.map((cat) => (
                <button type="button" key={cat} onClick={() => toggleCategory(cat)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                    categories.includes(cat) ? 'bg-signal text-ink-950 border-signal' : 'border-ink-200 dark:border-ink-800 text-ink-600'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>
          </details>
        </div>

        <details className="text-sm">
          <summary className="cursor-pointer font-medium">Filters</summary>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
            <label className="flex items-center gap-2"><input type="checkbox" onChange={(e) => setFilters((f) => ({ ...f, noWebsite: e.target.checked }))} /> No website</label>
            <label className="flex items-center gap-2"><input type="checkbox" onChange={(e) => setFilters((f) => ({ ...f, noApp: e.target.checked }))} /> No app</label>
            <label className="flex items-center gap-2"><input type="checkbox" onChange={(e) => setFilters((f) => ({ ...f, onlyEmail: e.target.checked }))} /> Has email</label>
            <label className="flex items-center gap-2"><input type="checkbox" onChange={(e) => setFilters((f) => ({ ...f, onlyPhone: e.target.checked }))} /> Has phone</label>
            <input className="input col-span-2 sm:col-span-1" placeholder="Min rating" type="number" step="0.1" min="0" max="5"
              onChange={(e) => setFilters((f) => ({ ...f, minRating: e.target.value || undefined }))} />
          </div>
        </details>

        {error && <p className="text-sm text-coral">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full sm:w-auto">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <SearchIcon size={16} />}
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>
    </div>
  );
}
