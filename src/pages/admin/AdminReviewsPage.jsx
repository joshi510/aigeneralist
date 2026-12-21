import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import Badge from '../../components/common/Badge';
import RatingStars from '../../components/storefront/RatingStars';
import { updateReviewStatusAsync } from '../../redux/slices/ordersSlice';
import { formatDate } from '../../utils/formatters';

export default function AdminReviewsPage() {
  const dispatch = useDispatch();
  const reviews = useSelector((state) => state.orders.reviews);
  const [filter, setFilter] = useState('All');

  const filtered = useMemo(() => {
    if (filter === 'All') return reviews;
    return reviews.filter((r) => r.status === filter);
  }, [reviews, filter]);

  const handleModerate = async (reviewId, status) => {
    const res = await dispatch(updateReviewStatusAsync({ reviewId, status }));
    if (updateReviewStatusAsync.fulfilled.match(res)) {
      toast.success(`Review marked ${status}`);
    } else {
      toast.error(res.payload || 'Unable to moderate review');
    }
  };

  const columns = [
    {
      key: 'productName',
      header: 'Product & Customer',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.productName}</p>
          <p className="text-xs text-slate-500">
            By {row.customerName} · {formatDate(row.createdAt)}
          </p>
        </div>
      ),
    },
    {
      key: 'rating',
      header: 'Rating & Comment',
      render: (row) => (
        <div className="max-w-md space-y-1">
          <RatingStars rating={row.rating} />
          <p className="text-xs font-semibold text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-600 line-clamp-2">{row.comment}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          tone={
            row.status === 'Approved'
              ? 'success'
              : row.status === 'Rejected'
              ? 'danger'
              : 'warning'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Moderation',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleModerate(row.id, 'Approved')}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
          >
            <Check className="h-3.5 w-3.5" />
            Approve
          </button>
          <button
            type="button"
            onClick={() => handleModerate(row.id, 'Rejected')}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
          >
            <X className="h-3.5 w-3.5" />
            Reject
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Review Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Moderate customer ratings before publishing to storefront product pages.
          </p>
        </div>

        <div className="flex gap-2">
          {['All', 'Pending', 'Approved', 'Rejected'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                filter === tab
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
