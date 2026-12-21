import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { addToCart, syncCartToServer } from '../../redux/slices/cartSlice';
import { toggleWishlistAsync } from '../../redux/slices/wishlistSlice';
import { calculateDiscountPercent, formatCurrency } from '../../utils/formatters';
import SmartImage from '../common/SmartImage';
import RatingStars from './RatingStars';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isWishlisted = wishlistItems.some((item) => item.id === product.id);
  const discount = calculateDiscountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0 || product.status === 'Out of Stock';

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    const defaultVariant = product.variants?.[0] || null;
    dispatch(addToCart({ product, variant: defaultVariant, quantity: 1 }));
    dispatch(syncCartToServer());
    toast.success(`Added ${product.name} to cart`);
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlistAsync(product));
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  return (
    <div className="group flex flex-col rounded-xl border border-slate-200/90 bg-white overflow-hidden transition-all duration-200 hover:border-slate-300 hover:shadow-card">
      <Link to={`/products/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <SmartImage
          src={product.images?.[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-white">
              -{discount}%
            </span>
          )}
          {outOfStock && (
            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white">
              Out of Stock
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
            isWishlisted
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-white/70 bg-white/90 text-slate-600 hover:text-slate-900'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-600' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>{product.brand}</span>
          <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-1 text-sm font-semibold text-slate-900 hover:text-slate-700"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-2 text-xs text-slate-500 leading-relaxed">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold text-slate-900">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAddToCart}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-900 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{outOfStock ? 'Sold Out' : 'Add'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
