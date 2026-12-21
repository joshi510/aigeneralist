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
import SmartImage from '../../components/common/SmartImage';
import {
  createCategoryAsync,
  deleteCategoryAsync,
  updateCategoryAsync,
} from '../../redux/slices/categoriesSlice';
import { slugify } from '../../utils/formatters';

export default function AdminCategoriesPage() {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.categories.items);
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
      name: '',
      description: '',
      image:
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    reset(cat);
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    if (editing) {
      const res = await dispatch(
        updateCategoryAsync({ ...editing, ...values, slug: slugify(values.name) })
      );
      if (updateCategoryAsync.fulfilled.match(res)) {
        toast.success('Category updated');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Failed to update category');
      }
    } else {
      const res = await dispatch(createCategoryAsync({ ...values, slug: slugify(values.name) }));
      if (createCategoryAsync.fulfilled.match(res)) {
        toast.success('Category created');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Failed to create category');
      }
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Category',
      render: (row) => (
        <div className="flex items-center gap-3">
          <SmartImage
            src={row.image}
            alt={row.name}
            className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
          />
          <div>
            <p className="font-semibold text-slate-900">{row.name}</p>
            <p className="text-xs text-slate-500">/{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (row) => (
        <p className="max-w-xs truncate text-xs text-slate-600">{row.description}</p>
      ),
    },
    {
      key: 'productCount',
      header: 'Products',
      render: (row) => <span className="text-sm text-slate-700">{row.productCount || 0}</span>,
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
            aria-label="Edit category"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
            aria-label="Delete category"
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
            Category Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize storefront collections and visibility status.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      <DataTable columns={columns} data={categories} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add New Category'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Category Name"
            error={errors.name?.message}
            {...register('name', { required: 'Category name is required' })}
          />
          <FormInput
            label="Description"
            as="textarea"
            rows={3}
            error={errors.description?.message}
            {...register('description', { required: 'Description is required' })}
          />
          <FormInput
            label="Category Image URL"
            error={errors.image?.message}
            {...register('image', { required: 'Image URL is required' })}
          />
          <FormInput label="Status" as="select" {...register('status')}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </FormInput>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? 'Update' : 'Create Category'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          const res = await dispatch(deleteCategoryAsync(deleteTarget.id));
          if (deleteCategoryAsync.fulfilled.match(res)) {
            toast.success('Category deleted');
          } else {
            toast.error(res.payload || 'Unable to delete category');
          }
        }}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
