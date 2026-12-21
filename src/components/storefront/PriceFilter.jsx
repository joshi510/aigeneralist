import { formatCurrency } from '../../utils/formatters';

export default function PriceFilter({ minPrice, maxPrice, onChange }) {
  const presets = [
    { label: 'All Prices', min: 0, max: 500 },
    { label: 'Under $100', min: 0, max: 100 },
    { label: '$100 – $200', min: 100, max: 200 },
    { label: '$200+', min: 200, max: 500 },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>{formatCurrency(minPrice)}</span>
        <span>{formatCurrency(maxPrice)}</span>
      </div>

      <input
        type="range"
        min={0}
        max={500}
        step={10}
        value={maxPrice}
        onChange={(e) => onChange({ min: minPrice, max: Number(e.target.value) })}
        className="w-full accent-slate-900 cursor-pointer"
        aria-label="Maximum price"
      />

      <div className="grid grid-cols-2 gap-1.5">
        {presets.map((preset) => {
          const active = minPrice === preset.min && maxPrice === preset.max;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange({ min: preset.min, max: preset.max })}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
