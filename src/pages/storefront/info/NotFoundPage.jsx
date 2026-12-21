import { Link } from 'react-router-dom';
import Button from '../../../components/common/Button';

export default function NotFoundPage({ admin = false }) {
  return (
    <div className="container-page py-20 flex flex-col items-center text-center space-y-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">404</p>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Page not found</h1>
      <p className="max-w-md text-sm text-slate-500">
        The page you requested could not be found or has been moved.
      </p>
      <Link to={admin ? '/admin' : '/'} className="pt-2">
        <Button>{admin ? 'Back to Admin Dashboard' : 'Return to Storefront'}</Button>
      </Link>
    </div>
  );
}
