import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';
import SmartImage from '../../../components/common/SmartImage';
import { addToCart, syncCartToServer } from '../../../redux/slices/cartSlice';
import { toggleWishlistAsync } from '../../../redux/slices/wishlistSlice';
import { formatCurrency } from '../../../utils/formatters';

export default function AccountWishlistPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const items = useSelector((state) => state.wishlist.items);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="No saved items"
        description="Items you add to your wishlist will appear here."
        actionLabel="Browse Products"
        onAction={() => navigate('/products')}
      />
    );
  }

  return (
    <div className="card-surface p-6 space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">My Wishlist</h2>
      <div className="divide-y divide-slate-100">
        {items.map((product) => (
          <div key={product.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <SmartImage
                src={product.images?.[0]}
                alt={product.name}
                className="h-14 w-14 rounded-lg object-cover border border-slate-100 shrink-0"
              />
              <div className="min-w-0">
                <Link
                  to={`/products/${product.slug}`}
                  className="block truncate text-sm font-semibold text-slate-900 hover:underline"
                >
                  {product.name}
                </Link>
                <p className="text-xs text-slate-500">{formatCurrency(product.price)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={() => {
                  dispatch(
                    addToCart({ product, variant: product.variants?.[0] || null, quantity: 1 })
                  );
                  dispatch(syncCartToServer());
                  dispatch(toggleWishlistAsync(product));
                  toast.success('Moved to cart');
                }}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Move to Cart
              </Button>
              <button
                type="button"
                onClick={() => dispatch(toggleWishlistAsync(product))}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                aria-label="Remove item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
