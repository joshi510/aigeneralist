import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../../components/common/Button';
import Modal from '../../../components/common/Modal';
import FormInput from '../../../components/common/FormInput';
import Badge from '../../../components/common/Badge';
import EmptyState from '../../../components/common/EmptyState';
import {
  addCustomerAddressAsync,
  deleteCustomerAddressAsync,
  updateCustomerAddressAsync,
} from '../../../redux/slices/authSlice';

export default function AddressesPage() {
  const dispatch = useDispatch();
  const { addresses, user } = useSelector((state) => state.auth.customer);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const openAddModal = () => {
    setEditingAddress(null);
    reset({
      label: 'Home',
      fullName: user?.name || '',
      phone: user?.phone || '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
      isDefault: addresses.length === 0,
    });
    setModalOpen(true);
  };

  const openEditModal = (addr) => {
    setEditingAddress(addr);
    reset(addr);
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    if (editingAddress) {
      const res = await dispatch(updateCustomerAddressAsync({ ...editingAddress, ...values }));
      if (updateCustomerAddressAsync.fulfilled.match(res)) {
        toast.success('Address updated');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Failed to update address');
      }
    } else {
      const res = await dispatch(addCustomerAddressAsync(values));
      if (addCustomerAddressAsync.fulfilled.match(res)) {
        toast.success('Address added');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Failed to add address');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">My Addresses</h2>
          <p className="text-sm text-slate-500">Manage shipping addresses for faster checkout.</p>
        </div>
        <Button size="sm" onClick={openAddModal}>
          <Plus className="h-4 w-4" />
          Add Address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No saved addresses"
          description="Add a shipping address to streamline future checkouts."
          actionLabel="Add Address"
          onAction={openAddModal}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div key={addr.id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {addr.label}
                  </span>
                  {addr.isDefault && <Badge tone="dark">Default</Badge>}
                </div>
                <p className="text-sm font-semibold text-slate-900">{addr.fullName}</p>
                <p className="text-xs text-slate-600">{addr.street}</p>
                <p className="text-xs text-slate-600">
                  {addr.city}, {addr.state} {addr.postalCode}
                </p>
                <p className="text-xs text-slate-500">{addr.country} · {addr.phone}</p>
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                <Button variant="secondary" size="sm" onClick={() => openEditModal(addr)}>
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await dispatch(deleteCustomerAddressAsync(addr.id));
                    if (deleteCustomerAddressAsync.fulfilled.match(res)) {
                      toast.success('Address removed');
                    } else {
                      toast.error(res.payload || 'Failed to remove address');
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAddress ? 'Edit Address' : 'Add New Address'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Label"
              {...register('label', { required: 'Required' })}
              error={errors.label?.message}
            />
            <FormInput
              label="Full Name"
              {...register('fullName', { required: 'Required' })}
              error={errors.fullName?.message}
            />
            <FormInput
              label="Phone"
              {...register('phone', { required: 'Required' })}
              error={errors.phone?.message}
            />
            <FormInput
              label="Country"
              {...register('country', { required: 'Required' })}
              error={errors.country?.message}
            />
          </div>
          <FormInput
            label="Street Address"
            {...register('street', { required: 'Required' })}
            error={errors.street?.message}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <FormInput
              label="City"
              {...register('city', { required: 'Required' })}
              error={errors.city?.message}
            />
            <FormInput
              label="State"
              {...register('state', { required: 'Required' })}
              error={errors.state?.message}
            />
            <FormInput
              label="Postal Code"
              {...register('postalCode', { required: 'Required' })}
              error={errors.postalCode?.message}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" {...register('isDefault')} className="h-4 w-4 accent-slate-900" />
            <span>Set as default shipping address</span>
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Address</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
