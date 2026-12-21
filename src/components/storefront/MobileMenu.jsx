import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import BrandLogo from '../../assets/BrandLogo';
import SearchBar from './SearchBar';

export default function MobileMenu({
  isOpen,
  onClose,
  categories = [],
  isAuthenticated,
  user,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-elevated">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <BrandLogo />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-100">
          <SearchBar onSearchSubmit={onClose} />
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          <div>
            <p className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Shop
            </p>
            <div className="mt-2 space-y-1">
              <Link
                to="/products"
                onClick={onClose}
                className="block rounded-lg px-2.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                All Products
              </Link>
              {categories
                .filter((c) => c.status === 'Active')
                .map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    onClick={onClose}
                    className="block rounded-lg px-2.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    {cat.name}
                  </Link>
                ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Account & Info
            </p>
            <div className="mt-2 space-y-1">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/account"
                    onClick={onClose}
                    className="block rounded-lg px-2.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                  >
                    {user?.name || 'My Account'}
                  </Link>
                  <Link
                    to="/account/orders"
                    onClick={onClose}
                    className="block rounded-lg px-2.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    My Orders
                  </Link>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={onClose}
                  className="block rounded-lg px-2.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Sign In / Register
                </Link>
              )}
              <Link
                to="/wishlist"
                onClick={onClose}
                className="block rounded-lg px-2.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                Wishlist
              </Link>
              <Link
                to="/about"
                onClick={onClose}
                className="block rounded-lg px-2.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                onClick={onClose}
                className="block rounded-lg px-2.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                Contact
              </Link>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}
