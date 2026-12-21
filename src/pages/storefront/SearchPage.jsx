import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search } from 'lucide-react';
import ProductGrid from '../../components/storefront/ProductGrid';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import { SORT_OPTIONS } from '../../utils/constants';
import { useDebounce } from '../../hooks/useDebounce';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const debouncedQuery = useDebounce(query, 200);
  const products = useSelector((state) => state.products.items);
  const categories = useSelector((state) => state.categories.items);

  const popularTerms = ['Headphones', 'Keyboard', 'Backpack', 'Lamp', 'Runner'];

  const results = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    let list = products.filter((p) => p.status !== 'Draft');

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating-desc') sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [products, debouncedQuery, selectedCategory, sortBy]);

  const handleTermClick = (term) => {
    setQuery(term);
    setSearchParams({ q: term });
  };

  return (
    <div className="container-page py-8 lg:py-12 space-y-8">
      <Breadcrumbs items={[{ label: 'Search' }]} />

      <div className="space-y-4">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
          Search Catalog
        </h1>

        <div className="relative max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchParams(e.target.value ? { q: e.target.value } : {});
            }}
            placeholder="Search by product name, brand, or category..."
            className="input-field pl-11 py-3"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">Popular searches:</span>
          {popularTerms.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => handleTermClick(term)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 hover:border-slate-900 hover:bg-white"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All
          </button>
          {categories
            .filter((c) => c.status === 'Active')
            .map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat.slug
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ProductGrid
        products={results}
        columns={4}
        emptyTitle="No matching products found"
        emptyDescription={`We couldn't find anything matching "${query}". Try searching for "Headphones", "Keyboard", or clearing filters.`}
        onResetFilters={() => {
          setQuery('');
          setSelectedCategory('all');
          setSearchParams({});
        }}
      />
    </div>
  );
}
