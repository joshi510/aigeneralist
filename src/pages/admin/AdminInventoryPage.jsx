import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormInput from '../../components/common/FormInput';
import SmartImage from '../../components/common/SmartImage';
import { updateProductStockAsync } from '../../redux/slices/productsSlice';

export default function AdminInventoryPage() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const [filterMode, setFilterMode] = useState('all');
  const [adjustProduct, setAdjustProduct] = useState(null);
  const [newStock, setNewStock] = useState(0);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock > 0 && p.stock <= 10).length,
    [products]
  );
  const outOfStockCount = useMemo(
    () => products.filter((p) => p.stock <= 0).length,
    [products]
  );

  const filtered = useMemo(() => {
    if (filterMode === 'low') return products.filter((p) => p.stock > 0 && p.stock <= 10);
    if (filterMode === 'out') return products.filter((p) => p.stock <= 0);
    return products;
  }, [products, filterMode]);

  const openAdjust = (product) => {
    setAdjustProduct(product);
    setNewStock(product.stock);
  };

  const handleSaveStock = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      updateProductStockAsync({ productId: adjustProduct.id, stock: Number(newStock) })
    );
    if (updateProductStockAsync.fulfilled.match(res)) {
      toast.success(`Updated stock for ${adjustProduct.name}`);
      setAdjustProduct(null);
    } else {
      toast.error(res.payload || 'Unable to update stock');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Product / SKU',
      render: (row) => (
        <div className="flex items-center gap-3">
          <SmartImage
            src={row.images?.[0]}
            alt={row.name}
            className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
          />
          <div>
            <p className="font-semibold text-slate-900">{row.name}</p>
            <p className="text-xs text-slate-500">{row.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'categoryName',
      header: 'Category',
      render: (row) => <span className="text-xs text-slate-600">{row.categoryName}</span>,
    },
    {
      key: 'stock',
      header: 'Quantity on Hand',
      render: (row) => <span className="font-semibold text-slate-900">{row.stock}</span>,
    },
    {
      key: 'inventoryStatus',
      header: 'Inventory Status',
      render: (row) => {
        if (row.stock <= 0) return <Badge tone="danger">Out of Stock</Badge>;
        if (row.stock <= 10) return <Badge tone="warning">Low Stock</Badge>;
        return <Badge tone="success">Healthy</Badge>;
      },
    },
    {
      key: 'actions',
      header: 'Adjust',
      render: (row) => (
        <Button variant="secondary" size="sm" onClick={() => openAdjust(row)}>
          Update Stock
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Inventory Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor SKU stock levels and resolve low-stock alerts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${products.length})` },
            { id: 'low', label: `Low Stock (${lowStockCount})` },
            { id: 'out', label: `Out of Stock (${outOfStockCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                filterMode === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>
            <strong>{lowStockCount}</strong> products currently have 10 or fewer units remaining in
            inventory.
          </span>
        </div>
      )}

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={Boolean(adjustProduct)}
        onClose={() => setAdjustProduct(null)}
        title="Adjust Stock Level"
        maxWidth="max-w-sm"
      >
        {adjustProduct && (
          <form onSubmit={handleSaveStock} className="space-y-4">
            <p className="text-sm font-medium text-slate-900">{adjustProduct.name}</p>
            <FormInput
              label="New Stock Quantity"
              type="number"
              min={0}
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
            />
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setAdjustProduct(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Stock</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
