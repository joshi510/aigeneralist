import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import BrandLogo from '../../assets/BrandLogo';
import { setNewsletterSubscribed } from '../../redux/slices/uiSlice';
import { reviewService } from '../../services/reviewService';
import { emailPattern } from '../../utils/validators';

export default function Footer() {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.categories.items);
  const newsletterSubscribed = useSelector((state) => state.ui.newsletterSubscribed);
  const [email, setEmail] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!emailPattern.test(email.trim())) {
      toast.error('Please enter a valid email address.');
      return;
    }
    try {
      const res = await reviewService.subscribeNewsletter(email.trim());
      dispatch(setNewsletterSubscribed(true));
      setEmail('');
      toast.success(res.message || 'Subscribed to Atelier updates.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <footer className="border-t border-slate-200 bg-slate-50/70">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Link to="/">
              <BrandLogo />
            </Link>
            <p className="max-w-sm text-sm text-slate-600 leading-relaxed">
              Thoughtfully engineered electronics, everyday carry, and studio essentials built for
              lasting daily utility.
            </p>

            <form onSubmit={handleSubscribe} className="pt-2 space-y-2 max-w-sm">
              <label htmlFor="footer-newsletter" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Join the dispatch
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field py-2"
                  disabled={newsletterSubscribed}
                />
                <button
                  type="submit"
                  disabled={newsletterSubscribed}
                  className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {newsletterSubscribed ? 'Joined' : 'Join'}
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li>
                  <Link to="/products" className="hover:text-slate-900">
                    All Products
                  </Link>
                </li>
                {categories.slice(0, 5).map((cat) => (
                  <li key={cat.id}>
                    <Link to={`/category/${cat.slug}`} className="hover:text-slate-900">
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li>
                  <Link to="/about" className="hover:text-slate-900">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-slate-900">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-slate-900">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link to="/admin/login" className="hover:text-slate-900">
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Account & Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li>
                  <Link to="/account" className="hover:text-slate-900">
                    My Account
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className="hover:text-slate-900">
                    Shopping Cart
                  </Link>
                </li>
                <li>
                  <Link to="/privacy-policy" className="hover:text-slate-900">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-slate-900">
                    Terms & Conditions
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Atelier Commerce Inc. All rights reserved.</p>
          <p>Crafted with precision. FastAPI-ready architecture.</p>
        </div>
      </div>
    </footer>
  );
}
