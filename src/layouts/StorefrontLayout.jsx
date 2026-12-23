import { Outlet } from 'react-router-dom';
import Header from '../components/storefront/Header';
import Footer from '../components/storefront/Footer';
import StorefrontChatbot from '../components/storefront/StorefrontChatbot';
import { useScrollToTop } from '../hooks/useScrollToTop';

export default function StorefrontLayout() {
  useScrollToTop();

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <StorefrontChatbot />
    </div>
  );
}
