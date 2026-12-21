import { useMemo, useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, X } from 'lucide-react';
import SmartImage from '../common/SmartImage';
import { formatCurrency } from '../../utils/formatters';

export default function SearchBar({ className = '', onSearchSubmit, autoFocus = false }) {
  const navigate = useNavigate();
  const products = useSelector((state) => state.products.items);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.status !== 'Draft' &&
          (p.name.toLowerCase().includes(q) ||
            p.categoryName.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [query, products]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (onSearchSubmit) onSearchSubmit(trimmed);
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          autoFocus={autoFocus}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search headphones, backpacks, keyboards..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:bg-white focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 rounded p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-elevated">
          {suggestions.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {suggestions.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(`/products/${product.slug}`);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50 transition-colors"
                  >
                    <SmartImage
                      src={product.images?.[0]}
                      alt={product.name}
                      className="h-10 w-10 rounded-lg object-cover border border-slate-100"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{product.name}</p>
                      <p className="text-xs text-slate-500">{product.categoryName}</p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {formatCurrency(product.price)}
                    </span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full bg-slate-50 px-4 py-2.5 text-center text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  View all results for &ldquo;{query.trim()}&rdquo;
                </button>
              </li>
            </ul>
          ) : (
            <div className="px-4 py-4 text-center text-xs text-slate-500">
              No instant matches for &ldquo;{query.trim()}&rdquo;. Press Enter to search catalog.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
