import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { mockHeroBanners } from '../../data/navigation';
import CategoryCard from '../../components/storefront/CategoryCard';
import ProductGrid from '../../components/storefront/ProductGrid';
import SmartImage from '../../components/common/SmartImage';
import Button from '../../components/common/Button';
import { setNewsletterSubscribed } from '../../redux/slices/uiSlice';
import { reviewService } from '../../services/reviewService';
import { emailPattern } from '../../utils/validators';

export default function HomePage() {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.categories.items);
  const products = useSelector((state) => state.products.items);
  const newsletterSubscribed = useSelector((state) => state.ui.newsletterSubscribed);
  const [email, setEmail] = useState('');

  const hero = mockHeroBanners[0];
  const activeProducts = products.filter((p) => p.status !== 'Draft');
  const activeCategories = categories.filter((c) => c.status === 'Active').slice(0, 6);
  const trendingProducts = activeProducts.filter((p) => p.isTrending).slice(0, 4);
  const bestSellers = activeProducts.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = activeProducts.filter((p) => p.isNewArrival).slice(0, 4);
  const recommended = activeProducts.filter((p) => p.isRecommended).slice(0, 4);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!emailPattern.test(email.trim())) {
      toast.error('Please enter a valid email address.');
      return;
    }
    try {
      const res = await reviewService.subscribeNewsletter(email.trim());
      dispatch(setNewsletterSubscribed(true));
      setEmail('');
      toast.success(res.message || 'Welcome to the Atelier Dispatch.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Banner */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="container-page grid items-center gap-10 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
              {hero.eyebrow}
            </span>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-[1.12]">
              {hero.title}
            </h1>
            <p className="max-w-lg text-base text-slate-600 leading-relaxed">
              {hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to={hero.ctaTo}>
                <Button size="lg">
                  <span>{hero.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to={hero.secondaryTo}>
                <Button variant="secondary" size="lg">
                  {hero.secondaryLabel}
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/11] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
              <SmartImage
                src={hero.image}
                alt={hero.title}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="container-page">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Truck,
              title: 'Free Shipping Over $150',
              desc: 'Fast, tracked delivery across all US orders.',
            },
            {
              icon: RefreshCw,
              title: '30-Day Easy Returns',
              desc: 'Complimentary return pickups with instant refunds.',
            },
            {
              icon: ShieldCheck,
              title: '2-Year Studio Warranty',
              desc: 'Protected hardware and craftsmanship guarantee.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-white p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Categories */}
      <section className="container-page space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="section-heading">Featured Categories</h2>
            <p className="mt-1 text-sm text-slate-500">
              Curated collections across audio, carry, workspace, and apparel.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-medium text-slate-900 hover:text-slate-600 inline-flex items-center gap-1"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {activeCategories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* Trending Products */}
      <section className="container-page space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="section-heading">Trending Now</h2>
            <p className="mt-1 text-sm text-slate-500">
              Most-loved releases from our community this week.
            </p>
          </div>
          <Link to="/products" className="text-sm font-medium text-slate-900 hover:text-slate-600">
            Shop all
          </Link>
        </div>
        <ProductGrid products={trendingProducts} columns={4} />
      </section>

      {/* Promotional Split Banner */}
      <section className="container-page">
        <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-white lg:grid-cols-12">
          <div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-center space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Workspace Upgrade
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Save 10% on your first studio setup with code WELCOME10.
            </h2>
            <p className="max-w-lg text-sm text-slate-300 leading-relaxed">
              Pair the Keystone 75% Mechanical Keyboard with our anodized aluminum stand and Halo
              task lamp for an effortless daily desk experience.
            </p>
            <div className="pt-2">
              <Link to="/category/desk-workspace">
                <Button variant="secondary">Explore Workspace</Button>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[240px]">
            <SmartImage
              src="https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80"
              alt="Minimalist desk workspace"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="container-page space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="section-heading">Best-Selling Essentials</h2>
            <p className="mt-1 text-sm text-slate-500">
              Proven everyday favorites with top customer ratings.
            </p>
          </div>
          <Link to="/products" className="text-sm font-medium text-slate-900 hover:text-slate-600">
            Browse catalog
          </Link>
        </div>
        <ProductGrid products={bestSellers} columns={4} />
      </section>

      {/* New Arrivals */}
      <section className="container-page space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="section-heading">New Arrivals</h2>
            <p className="mt-1 text-sm text-slate-500">
              Fresh studio drops ready for immediate dispatch.
            </p>
          </div>
          <Link to="/products" className="text-sm font-medium text-slate-900 hover:text-slate-600">
            See latest
          </Link>
        </div>
        <ProductGrid products={newArrivals} columns={4} />
      </section>

      {/* Recommended Products */}
      <section className="container-page space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="section-heading">Recommended For You</h2>
            <p className="mt-1 text-sm text-slate-500">
              Curated picks based on precision engineering and customer feedback.
            </p>
          </div>
        </div>
        <ProductGrid products={recommended} columns={4} />
      </section>

      {/* Newsletter Section */}
      <section className="container-page">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 sm:px-12 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-lg space-y-1.5">
            <h2 className="text-xl font-semibold text-slate-900">
              Early access to new releases & private offers.
            </h2>
            <p className="text-sm text-slate-500">
              Thoughtful product dispatches once a month. No clutter, unsubscribe anytime.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex w-full max-w-md gap-2.5">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              disabled={newsletterSubscribed}
              className="input-field"
            />
            <Button type="submit" disabled={newsletterSubscribed} className="shrink-0">
              {newsletterSubscribed ? 'Subscribed' : 'Subscribe'}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
