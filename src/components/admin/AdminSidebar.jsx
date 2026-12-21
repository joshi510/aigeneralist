import { NavLink, Link } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  FolderTree,
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingCart,
  Store,
  TicketPercent,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../../assets/BrandLogo';

const adminNavItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

export default function AdminSidebar({ mobileOpen, onClose }) {
  const navContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/admin" onClick={onClose}>
          <BrandLogo dark />
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
          aria-label="Close admin sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
        Admin Console
      </div>

      <nav className="flex-1 overflow-y-auto px-3 space-y-1">
        {adminNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white text-slate-900'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
        >
          <Store className="h-4 w-4" />
          <span>View Customer Storefront</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/50" onClick={onClose} />
          <div className="relative z-10 h-full w-64 shadow-elevated">{navContent}</div>
        </div>
      )}
    </>
  );
}
