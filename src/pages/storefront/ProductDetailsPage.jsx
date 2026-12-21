import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import ProductGallery from '../../components/storefront/ProductGallery';
import RatingStars from '../../components/storefront/RatingStars';
import ProductGrid from '../../components/storefront/ProductGrid';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { addToCart, syncCartToServer } from '../../redux/slices/cartSlice';
import { toggleWishlistAsync } from '../../redux/slices/wishlistSlice';
import { createReviewAsync, fetchReviews } from '../../redux/slices/ordersSlice';
import { calculateDiscountPercent, formatCurrency, formatDate } from '../../utils/formatters';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const products = useSelector((state) => state.products.items);
  const reviews = useSelector((state) => state.orders.reviews);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants?.[0] || null);
      setQuantity(1);
      dispatch(fetchReviews(product.id));
    }
  }, [product, dispatch]);

  if (!product) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Product not found"
          description="The item you are looking for may have been removed or renamed."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      </div>
    );
  }

  const activePrice = selectedVariant?.price ?? product.price;
  const activeStock = selectedVariant?.stock ?? product.stock;
  const activeSku = selectedVariant?.sku ?? product.sku;
  const discount = calculateDiscountPercent(activePrice, product.compareAtPrice);
  const isWishlisted = wishlistItems.some((item) => item.id === product.id);
  const outOfStock = activeStock <= 0 || product.status === 'Out of Stock';

  const productReviews = reviews.filter(
    (r) => r.productId === product.id && r.status === 'Approved'
  );
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId && p.status !== 'Draft')
    .slice(0, 4);

  const handleAddToCart = () => {
    if (outOfStock) return;
    dispatch(addToCart({ product, variant: selectedVariant, quantity }));
    dispatch(syncCartToServer());
    toast.success(`Added ${quantity} × ${product.name} to cart`);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    dispatch(addToCart({ product, variant: selectedVariant, quantity }));
    dispatch(syncCartToServer());
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) {
      toast.error('Please enter both a review title and comment.');
      return;
    }
    const res = await dispatch(
      createReviewAsync({
        productId: product.id,
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
      })
    );
    if (createReviewAsync.fulfilled.match(res)) {
      setReviewTitle('');
      setReviewComment('');
      setReviewRating(5);
      toast.success('Review submitted.');
    } else {
      toast.error(res.payload || 'Unable to submit review.');
    }
  };

  return (
    <div className="container-page py-8 lg:py-12 space-y-16">
      <div className="space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Products', to: '/products' },
            { label: product.categoryName, to: `/category/${product.categorySlug}` },
            { label: product.name },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ProductGallery images={product.images} productName={product.name} />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2 border-b border-slate-200 pb-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {product.brand} · SKU {activeSku}
                </span>
                <Badge tone={outOfStock ? 'danger' : activeStock <= 5 ? 'warning' : 'success'}>
                  {outOfStock
                    ? 'Out of Stock'
                    : activeStock <= 5
                    ? `Low Stock (${activeStock} left)`
                    : `In Stock (${activeStock} available)`}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                {product.name}
              </h1>

              <div className="flex items-center gap-4 pt-1">
                <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="md" />
              </div>

              <div className="flex items-baseline gap-3 pt-3">
                <span className="text-2xl font-semibold text-slate-900">
                  {formatCurrency(activePrice)}
                </span>
                {product.compareAtPrice && (
                  <>
                    <span className="text-base text-slate-400 line-through">
                      {formatCurrency(product.compareAtPrice)}
                    </span>
                    {discount > 0 && <Badge tone="dark">Save {discount}%</Badge>}
                  </>
                )}
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

            {/* Variants */}
            {product.variants?.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-900">Option</span>
                  <span className="text-slate-500">{selectedVariant?.name}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const active = selectedVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariant(variant);
                          setQuantity(1);
                        }}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {variant.colorHex && (
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: variant.colorHex }}
                          />
                        )}
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & CTAs */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || outOfStock}
                    className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(activeStock, q + 1))}
                    disabled={quantity >= activeStock || outOfStock}
                    className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  size="lg"
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                  className="flex-1 min-w-[160px]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    dispatch(toggleWishlistAsync(product));
                    toast.success(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
                  }}
                  aria-label="Toggle wishlist"
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition ${
                    isWishlisted
                      ? 'border-rose-200 bg-rose-50 text-rose-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-rose-600' : ''}`} />
                </button>
              </div>

              <Button
                variant="secondary"
                size="lg"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="w-full"
              >
                Buy Now
              </Button>
            </div>

            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 text-slate-900 shrink-0" />
                <span>Free standard shipping over $150</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-slate-900 shrink-0" />
                <span>2-year hardware & quality warranty</span>
              </div>
            </div>

            {/* Specifications */}
            {product.specifications?.length > 0 && (
              <div className="space-y-3 pt-2">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
                  Specifications
                </h2>
                <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                  {product.specifications.map((spec) => (
                    <div
                      key={spec.label}
                      className="grid grid-cols-2 gap-4 px-4 py-3 text-sm"
                    >
                      <span className="text-slate-500">{spec.label}</span>
                      <span className="font-medium text-slate-900 text-right">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="border-t border-slate-200 pt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="section-heading">Customer Reviews</h2>
          <p className="text-sm text-slate-500">
            Verified impressions from Atelier customers.
          </p>

          <form onSubmit={handleReviewSubmit} className="card-surface p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Write a Review</h3>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">Rating</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="input-field"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} {r === 1 ? 'Star' : 'Stars'}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">Title</label>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Summarize your experience"
                className="input-field"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">Comment</label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share build quality, comfort, or performance details..."
                className="input-field"
              />
            </div>
            <Button type="submit" className="w-full">
              Submit Review
            </Button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {productReviews.length > 0 ? (
            productReviews.map((rev) => (
              <div key={rev.id} className="card-surface p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <RatingStars rating={rev.rating} />
                  <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                </div>
                <h4 className="text-sm font-semibold text-slate-900">{rev.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                <p className="text-xs font-medium text-slate-500">— {rev.customerName}</p>
              </div>
            ))
          ) : (
            <EmptyState
              title="No reviews yet"
              description="Be the first customer to review this product."
            />
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-slate-200 pt-12 space-y-6">
          <h2 className="section-heading">Related Products</h2>
          <ProductGrid products={relatedProducts} columns={4} />
        </section>
      )}
    </div>
  );
}
