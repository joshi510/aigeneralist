import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { SlidersHorizontal, X } from 'lucide-react';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import FilterSidebar from '../../components/storefront/FilterSidebar';
import ProductGrid from '../../components/storefront/ProductGrid';
import Pagination from '../../components/common/Pagination';
import { usePagination } from '../../hooks/usePagination';
import { SORT_OPTIONS } from '../../utils/constants';
import {
  resetFilters,
  setCategoryFilter,
  setInStockOnly,
  setMinRating,
  setPage,
  setPriceRange,
  setSortBy,
  toggleBrandFilter,
} from '../../redux/slices/filtersSlice';

export default function ProductListingPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const categories = useSelector((state) => state.categories.items);
  const filters = useSelector((state) => state.filters);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    dispatch(setCategoryFilter(slug || 'all'));
  }, [slug, dispatch]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === (slug || filters.category)),
    [categories, slug, filters.category]
  );

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand).filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.status !== 'Draft');

    if (filters.category !== 'all') {
      list = list.filter((p) => p.categorySlug === filters.category);
    }
    if (filters.brands.length > 0) {
      list = list.filter((p) => filters.brands.includes(p.brand));
    }
    list = list.filter(
      (p) => p.price >= filters.minPrice && p.price <= filters.maxPrice
    );
    if (filters.minRating > 0) {
      list = list.filter((p) => p.rating >= filters.minRating);
    }
    if (filters.inStockOnly) {
      list = list.filter((p) => p.stock > 0 && p.status !== 'Out of Stock');
    }

    const sorted = [...list];
    switch (filters.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'bestselling':
        sorted.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
        break;
      case 'newest':
        sorted.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
        break;
      default:
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return sorted;
  }, [products, filters]);

  const { paginatedItems, totalItems, totalPages, currentPage } = usePagination(
    filteredProducts,
    filters.page,
    filters.perPage
  );

  const sidebarProps = {
    categories,
    brands,
    filters,
    onCategoryChange: (cat) => dispatch(setCategoryFilter(cat)),
    onBrandToggle: (brand) => dispatch(toggleBrandFilter(brand)),
    onPriceChange: (range) => dispatch(setPriceRange(range)),
    onRatingChange: (rating) => dispatch(setMinRating(rating)),
    onStockToggle: (checked) => dispatch(setInStockOnly(checked)),
    onReset: () => dispatch(resetFilters()),
  };

  return (
    <div className="container-page py-8 lg:py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Products', to: '/products' },
          ...(activeCategory ? [{ label: activeCategory.name }] : []),
        ]}
      />

      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            {activeCategory ? activeCategory.name : 'All Products'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            {activeCategory
              ? activeCategory.description
              : 'Explore our complete lineup of precision-crafted audio, carry, workspace, and apparel.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            {totalItems} {totalItems === 1 ? 'product' : 'products'}
          </span>

          <select
            value={filters.sortBy}
            onChange={(e) => dispatch(setSortBy(e.target.value))}
            aria-label="Sort products"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="hidden lg:block lg:col-span-3">
          <FilterSidebar {...sidebarProps} />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <ProductGrid
            products={paginatedItems}
            columns={3}
            onResetFilters={() => dispatch(resetFilters())}
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => {
              dispatch(setPage(p));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      </div>

      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-4 shadow-elevated">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">Filter Catalog</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterSidebar {...sidebarProps} />
          </div>
        </div>
      )}
    </div>
  );
}
