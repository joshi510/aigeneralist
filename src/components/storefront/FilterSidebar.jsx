import { RotateCcw } from 'lucide-react';
import PriceFilter from './PriceFilter';

export default function FilterSidebar({
  categories = [],
  brands = [],
  filters,
  onCategoryChange,
  onBrandToggle,
  onPriceChange,
  onRatingChange,
  onStockToggle,
  onReset,
}) {
  return (
    <aside className="space-y-6 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-sm font-semibold text-slate-900">Filters</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Category Filter */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`w-full rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
              filters.category === 'all'
                ? 'bg-slate-900 font-medium text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {categories
            .filter((c) => c.status === 'Active')
            .map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.slug)}
                className={`w-full rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
                  filters.category === cat.slug
                    ? 'bg-slate-900 font-medium text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
        </div>
      </div>

      {/* Price Filter */}
      <div className="space-y-2.5 border-t border-slate-100 pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Price Range
        </h3>
        <PriceFilter
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          onChange={onPriceChange}
        />
      </div>

      {/* Brand Filter */}
      <div className="space-y-2.5 border-t border-slate-100 pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Brand
        </h3>
        <div className="space-y-2">
          {brands.map((brand) => (
            <label key={brand} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.brands.includes(brand)}
                onChange={() => onBrandToggle(brand)}
                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rating Filter */}
      <div className="space-y-2.5 border-t border-slate-100 pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Minimum Rating
        </h3>
        <div className="space-y-1.5">
          {[4.5, 4, 3, 0].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onRatingChange(rating)}
              className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition ${
                filters.minRating === rating
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {rating === 0 ? 'All Ratings' : `${rating}+ Stars`}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-slate-100 pt-5">
        <label className="flex items-center justify-between text-sm text-slate-700 cursor-pointer">
          <span className="font-medium">In Stock Only</span>
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onStockToggle(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
          />
        </label>
      </div>
    </aside>
  );
}
