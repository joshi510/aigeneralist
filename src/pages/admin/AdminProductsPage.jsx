import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormInput from '../../components/common/FormInput';
import SmartImage from '../../components/common/SmartImage';
import {
  createProductAsync,
  deleteProductAsync,
  updateProductAsync,
} from '../../redux/slices/productsSlice';
import { formatCurrency, slugify } from '../../utils/formatters';

export default function AdminProductsPage() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const categories = useSelector((state) => state.categories.items);

  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
    );
  }, [products, query]);

  const openAdd = () => {
    setEditing(null);
    reset({
      name: '',
      sku: `ATL-NEW-${Math.floor(100 + Math.random() * 900)}`,
      brand: 'Atelier Studio',
      categoryId: categories[0]?.id || 'cat-1',
      price: 129,
      compareAtPrice: 159,
      stock: 20,
      status: 'Active',
      imageUrl:
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
      variantName: 'Default Edition',
      shortDescription: 'Precision-engineered everyday studio essential.',
      description: 'Crafted with durable anodized materials and clean minimalist ergonomics.',
    });
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    reset({
      ...product,
      imageUrl: product.images?.[0] || '',
      variantName: product.variants?.[0]?.name || 'Standard',
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    const cat = categories.find((c) => c.id === values.categoryId) || categories[0];
    const priceNum = Number(values.price);
    const compareNum = values.compareAtPrice ? Number(values.compareAtPrice) : null;
    const stockNum = Number(values.stock);

    const payload = {
      name: values.name,
      slug: slugify(values.name),
      sku: values.sku,
      brand: values.brand,
      categoryId: cat.id,
      price: priceNum,
      compareAtPrice: compareNum,
      stock: stockNum,
      status: values.status,
      shortDescription: values.shortDescription,
      description: values.description,
      images: [values.imageUrl],
      variants: [
        {
          id: editing?.variants?.[0]?.id || undefined,
          name: values.variantName || 'Standard',
          colorHex: '#0f172a',
          price: priceNum,
          stock: stockNum,
          sku: editing?.variants?.[0]?.sku || `${values.sku}-V1`,
        },
      ],
      specifications: editing?.specifications || [{ label: 'Warranty', value: '2 Years' }],
      isFeatured: editing?.isFeatured ?? true,
      isTrending: editing?.isTrending ?? false,
      isBestSeller: editing?.isBestSeller ?? false,
      isNewArrival: editing?.isNewArrival ?? true,
      isRecommended: editing?.isRecommended ?? true,
    };

    if (editing) {
      const res = await dispatch(updateProductAsync({ id: editing.id, ...payload }));
      if (updateProductAsync.fulfilled.match(res)) {
        toast.success('Product updated');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Failed to update product');
      }
    } else {
      const res = await dispatch(createProductAsync(payload));
      if (createProductAsync.fulfilled.match(res)) {
        toast.success('Product added');
        setModalOpen(false);
      } else {
        toast.error(res.payload || 'Failed to add product');
      }
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Product',
      render: (row) => (
        <div className="flex items-center gap-3">
          <SmartImage
            src={row.images?.[0]}
            alt={row.name}
            className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
          />
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900 max-w-[220px]">{row.name}</p>
            <p className="text-xs text-slate-500">
              {row.sku} · {row.categoryName}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      render: (row) => <span className="font-semibold text-slate-900">{formatCurrency(row.price)}</span>,
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (row) => (
        <span className={row.stock <= 5 ? 'font-semibold text-rose-600' : 'text-slate-700'}>
          {row.stock}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          tone={
            row.status === 'Active'
              ? 'success'
              : row.status === 'Out of Stock'
              ? 'danger'
              : 'neutral'
          }
        >
          {row.status}
        </Badge>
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
            aria-label="Edit product"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
            aria-label="Delete product"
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
            Product Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage catalog items, pricing, SKUs, variants, and stock.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products or SKU..."
          className="input-field pl-10"
        />
      </div>

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add New Product'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Product Name"
              error={errors.name?.message}
              {...register('name', { required: 'Name is required' })}
            />
            <FormInput
              label="SKU"
              error={errors.sku?.message}
              {...register('sku', { required: 'SKU is required' })}
            />
            <FormInput
              label="Brand"
              error={errors.brand?.message}
              {...register('brand', { required: 'Brand is required' })}
            />
            <FormInput label="Category" as="select" {...register('categoryId')}>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </FormInput>
            <FormInput
              label="Price ($)"
              type="number"
              step="0.01"
              error={errors.price?.message}
              {...register('price', { required: 'Price is required', min: 1 })}
            />
            <FormInput
              label="Compare-at Price ($)"
              type="number"
              step="0.01"
              {...register('compareAtPrice')}
            />
            <FormInput
              label="Stock Quantity"
              type="number"
              error={errors.stock?.message}
              {...register('stock', { required: 'Stock is required', min: 0 })}
            />
            <FormInput label="Status" as="select" {...register('status')}>
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Out of Stock">Out of Stock</option>
            </FormInput>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Primary Variant Label"
              {...register('variantName')}
            />
            <FormInput
              label="Product Image URL"
              error={errors.imageUrl?.message}
              {...register('imageUrl', { required: 'Image URL is required' })}
            />
          </div>

          <FormInput
            label="Short Description"
            error={errors.shortDescription?.message}
            {...register('shortDescription', { required: 'Required' })}
          />
          <FormInput
            label="Full Description"
            as="textarea"
            rows={3}
            {...register('description')}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Create Product'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          const res = await dispatch(deleteProductAsync(deleteTarget.id));
          if (deleteProductAsync.fulfilled.match(res)) {
            toast.success('Product deleted');
          } else {
            toast.error(res.payload || 'Unable to delete product');
          }
        }}
        title="Delete Product"
        message={`Remove "${deleteTarget?.name}" from the catalog?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
