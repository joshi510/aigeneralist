export default function BrandLogo({ className = '', dark = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold tracking-tighter ${
          dark
            ? 'border-white/20 bg-white text-slate-900'
            : 'border-slate-900 bg-slate-900 text-white'
        }`}
      >
        AT
      </span>
      <span
        className={`text-base font-semibold tracking-[0.16em] uppercase ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        Atelier
      </span>
    </span>
  );
}
