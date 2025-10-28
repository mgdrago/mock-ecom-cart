const shimmer =
  'relative overflow-hidden rounded-2xl bg-slate-200 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.5s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent';

export const ProductsSkeleton = () => (
  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
    {Array.from({ length: 8 }).map((_, index) => (
      <div key={index} className="space-y-4 rounded-2xl border border-white/50 bg-white/70 p-4 shadow-xl backdrop-blur-lg">
        <div className={`${shimmer} aspect-square`} />
        <div className={`${shimmer} h-5 w-3/4`} />
        <div className={`${shimmer} h-4 w-full`} />
        <div className={`${shimmer} h-4 w-2/3`} />
        <div className="flex gap-3">
          <div className={`${shimmer} h-10 w-full`} />
          <div className={`${shimmer} h-10 w-full`} />
        </div>
      </div>
    ))}
  </div>
);

export const CartSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 3 }).map((_, index) => (
      <div key={index} className="flex flex-col gap-4 rounded-2xl border border-white/50 bg-white/70 p-4 shadow-xl backdrop-blur-lg shadow-sm md:flex-row md:items-center">
        <div className={`${shimmer} h-20 w-20 rounded-xl`} />
        <div className="flex flex-1 flex-col gap-3">
          <div className={`${shimmer} h-5 w-2/3`} />
          <div className={`${shimmer} h-4 w-full`} />
        </div>
        <div className={`${shimmer} h-10 w-24`} />
      </div>
    ))}
  </div>
);
