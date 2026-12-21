import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, reviewCount, size = 'sm' }) {
  const iconSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rating >= star - 0.25;
          return (
            <Star
              key={star}
              className={`${iconSize} ${
                filled ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300'
              }`}
            />
          );
        })}
      </div>
      <span className="text-xs font-medium text-slate-700">{Number(rating).toFixed(1)}</span>
      {typeof reviewCount === 'number' && (
        <span className="text-xs text-slate-400">({reviewCount})</span>
      )}
    </div>
  );
}
