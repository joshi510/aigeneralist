import { Link, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Menu, ShoppingBag, User } from 'lucide-react';
import BrandLogo from '../../assets/BrandLogo';
import { setMobileMenuOpen } from '../../redux/slices/uiSlice';
import SearchBar from './SearchBar';
import MobileMenu from './MobileMenu';

export default function Header() {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.categories.items);
  const cartItems = useSelector((state) => state.cart.items);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const { isAuthenticated, user } = useSelector((state) => state.auth.customer);
  const mobileMenuOpen = useSelector((state) => state.ui.mobileMenuOpen);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const activeCategories = categories.filter((c) => c.status === 'Active').slice(0, 5);

  return (
    <>
      <div className="bg-slate-900 text-center text-xs text-slate-200 py-2 px-4">
        Complimentary standard shipping on orders over $150 · Use code{' '}
        <span className="font-semibold text-white">WELCOME10</span> for 10% off
      </div>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => dispatch(setMobileMenuOpen(true))}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" aria-label="Atelier Home">
              <BrandLogo />
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-6">
            <NavLink
              to="/products"
              className={({ isActive }) =>
                `text-sm font-medium transition ${
                  isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
                }`
              }
            >
              Shop All
            </NavLink>
            {activeCategories.map((cat) => (
              <NavLink
                key={cat.id}
                to={`/category/${cat.slug}`}
                className={({ isActive }) =>
                  `text-sm transition ${
                    isActive
                      ? 'font-medium text-slate-900'
                      : 'text-slate-600 hover:text-slate-900'
                  }`
                }
              >
                {cat.name}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:block w-64 lg:w-72">
              <SearchBar />
            </div>

            <Link
              to={isAuthenticated ? '/account' : '/login'}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              aria-label="Account"
            >
              <User className="h-4 w-4" />
              <span className="hidden xl:inline">
                {isAuthenticated ? user?.name?.split(' ')[0] || 'Account' : 'Sign In'}
              </span>
            </Link>

            <Link
              to="/wishlist"
              className="relative rounded-lg p-2 text-slate-700 hover:bg-slate-100"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-slate-900 px-1 text-[10px] font-semibold text-white">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative rounded-lg p-2 text-slate-700 hover:bg-slate-100"
              aria-label="Shopping cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-slate-900 px-1 text-[10px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => dispatch(setMobileMenuOpen(false))}
        categories={categories}
        isAuthenticated={isAuthenticated}
        user={user}
      />
    </>
  );
}
