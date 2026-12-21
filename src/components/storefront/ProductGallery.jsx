import { useState } from 'react';
import SmartImage from '../common/SmartImage';

export default function ProductGallery({ images = [], productName = 'Product' }) {
  const safeImages = images.length > 0 ? images : [''];
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <div className="space-y-3">
      <div className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <SmartImage
          src={safeImages[selectedIndex] || safeImages[0]}
          alt={productName}
          className="h-full w-full object-cover"
        />
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`aspect-square overflow-hidden rounded-lg border transition ${
                selectedIndex === idx
                  ? 'border-slate-900 ring-2 ring-slate-900/15'
                  : 'border-slate-200 opacity-75 hover:opacity-100'
              }`}
            >
              <SmartImage
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
