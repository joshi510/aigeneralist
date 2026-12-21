import { Link, Outlet } from 'react-router-dom';
import BrandLogo from '../assets/BrandLogo';
import { useScrollToTop } from '../hooks/useScrollToTop';

export default function AuthLayout() {
  useScrollToTop();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70">
      <header className="border-b border-slate-200 bg-white">
        <div className="container-page flex h-16 items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>
          <Link to="/products" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Continue Shopping
          </Link>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-subtle">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
