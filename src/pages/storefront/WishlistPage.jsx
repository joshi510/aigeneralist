import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import EmptyState from '../../components/common/EmptyState';
import SmartImage from '../../components/common/SmartImage';
import Button from '../../components/common/Button';
import { addToCart, syncCartToServer } from '../../redux/slices/cartSlice';
import { toggleWishlistAsync } from '../../redux/slices/wishlistSlice';
import { formatCurrency } from '../../utils/formatters';

export default function WishlistPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const items = useSelector((state) => state.wishlist.items);

  const handleMoveToCart = (product) => {
    dispatch(addToCart({ product, variant: product.variants?.[0] || null, quantity: 1 }));
    dispatch(syncCartToServer());
    dispatch(toggleWishlistAsync(product));
    toast.success(`Moved ${product.name} to cart`);
  };

  if (items.length === 0) {
    return (
      <div className="container-page py-12 space-y-6">
        <Breadcrumbs items={[{ label: 'Wishlist' }]} />
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save your favorite products to revisit and move them into your cart anytime."
          actionLabel="Explore Catalog"
          onAction={() => navigate('/products')}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-12 space-y-8">
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />

      <div className="flex items-end justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Saved Wishlist
          </h1>
          <p className="mt-1 text-sm text-slate-500">{items.length} saved items</p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <div key={product.id} className="card-surface overflow-hidden flex flex-col">
            <Link to={`/products/${product.slug}`} className="aspect-[4/3] bg-slate-100">
              <SmartImage
                src={product.images?.[0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </Link>
            <div className="flex flex-1 flex-col p-4 space-y-3">
              <div>
                <p className="text-xs text-slate-500">{product.brand}</p>
                <Link
                  to={`/products/${product.slug}`}
                  className="mt-0.5 block truncate text-sm font-semibold text-slate-900"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {formatCurrency(product.price)}
                </p>
              </div>

              <div className="mt-auto flex items-center gap-2 pt-2">
                <Button
                  size="sm"
                  className="flex-1"
                  disabled={product.stock <= 0}
                  onClick={() => handleMoveToCart(product)}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Move to Cart
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    dispatch(toggleWishlistAsync(product));
                    toast.success('Removed from wishlist');
                  }}
                  aria-label="Remove from wishlist"
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
