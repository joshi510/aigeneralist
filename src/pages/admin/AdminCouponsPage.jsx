import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormInput from '../../components/common/FormInput';
import {
  createCouponAsync,
  deleteCouponAsync,
  updateCouponAsync,
} from '../../redux/slices/ordersSlice';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AdminCouponsPage() {
  const dispatch = useDispatch();
  const coupons = useSelector((state) => state.orders.coupons);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const openAdd = () => {
    setEditing(null);
    reset({
      code: '',
      type: 'percentage',
      value: 15,
      minOrderAmount: 50,
      maxDiscount: 100,
      expiryDate: '2027-12-31',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon);
    reset(coupon);
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      code: values.code.trim().toUpperCase(),
      value: Number(values.value),
      minOrderAmount: Number(values.minOrderAmount || 0),
      maxDiscount: values.maxDiscount ? Number(values.maxDiscount) : null,
      expiryDate: values.expiryDate || null,
    };
    if (editing) {
      const res = await dispatch(updateCouponAsync({ id: editing.id, ...payload }));
      if (updateCouponAsync.fulfilled.match(res)) {
        toast.success('Coupon updated');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Failed to update coupon');
      }
    } else {
      const res = await dispatch(createCouponAsync(payload));
      if (createCouponAsync.fulfilled.match(res)) {
        toast.success('Coupon created');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Failed to create coupon');
      }
    }
  };

  const columns = [
    {
      key: 'code',
      header: 'Code',
      render: (row) => <span className="font-mono font-semibold text-slate-900">{row.code}</span>,
    },
    {
      key: 'value',
      header: 'Discount',
      render: (row) => (
        <span className="text-sm text-slate-800">
          {row.type === 'percentage' ? `${row.value}%` : formatCurrency(row.value)}
        </span>
      ),
    },
    {
      key: 'minOrderAmount',
      header: 'Min Order',
      render: (row) => <span className="text-xs text-slate-600">{formatCurrency(row.minOrderAmount)}</span>,
    },
    {
      key: 'expiryDate',
      header: 'Expires',
      render: (row) => <span className="text-xs text-slate-600">{formatDate(row.expiryDate)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={row.status === 'Active' ? 'success' : 'neutral'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            aria-label="Edit coupon"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
            aria-label="Delete coupon"
          >
            <Trash2 className="h-3.5 w-3.5" />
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
            Coupon Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create promotional codes, percentage or fixed discounts, and expiry dates.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Create Coupon
        </Button>
      </div>

      <DataTable columns={columns} data={coupons} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Coupon' : 'Create Coupon'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Coupon Code"
            placeholder="SPRING15"
            className="uppercase"
            error={errors.code?.message}
            {...register('code', { required: 'Code is required' })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput label="Discount Type" as="select" {...register('type')}>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount ($)</option>
            </FormInput>
            <FormInput
              label="Discount Value"
              type="number"
              step="0.01"
              error={errors.value?.message}
              {...register('value', { required: 'Required', min: 1 })}
            />
            <FormInput
              label="Minimum Order ($)"
              type="number"
              {...register('minOrderAmount')}
            />
            <FormInput label="Expiry Date" type="date" {...register('expiryDate')} />
          </div>
          <FormInput label="Status" as="select" {...register('status')}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </FormInput>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? 'Update Coupon' : 'Create Coupon'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          const res = await dispatch(deleteCouponAsync(deleteTarget.id));
          if (deleteCouponAsync.fulfilled.match(res)) {
            toast.success('Coupon deleted');
          } else {
            toast.error(res.payload || 'Unable to delete coupon');
          }
        }}
        title="Delete Coupon"
        message={`Delete coupon code "${deleteTarget?.code}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
