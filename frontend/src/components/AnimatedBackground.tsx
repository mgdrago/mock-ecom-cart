const shapes = [
  { icon: '🛍️', className: 'top-16 left-[12%]', delay: 0 },
  { icon: '📱', className: 'top-1/3 right-[15%]', delay: 4 },
  { icon: '💻', className: 'top-1/2 left-[8%]', delay: 8 },
  { icon: '👗', className: 'bottom-24 right-[10%]', delay: 12 },
  { icon: '🎧', className: 'bottom-32 left-1/3', delay: 16 },
];

export const AnimatedBackground = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-indigo-50 opacity-80" />
    <div className="absolute inset-0 blur-3xl bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.25),rgba(59,130,246,0))] opacity-70" />
    <div className="absolute inset-0 blur-3xl bg-[radial-gradient(circle_at_80%_30%,rgba(129,140,248,0.25),rgba(129,140,248,0))] opacity-60" />
    {shapes.map((shape) => (
      <span
        key={shape.icon + shape.className}
        className={`absolute text-5xl md:text-6xl opacity-30 animate-[float_18s_ease-in-out_infinite] ${shape.className}`}
        style={{ animationDelay: `${shape.delay}s` }}
        aria-hidden
      >
        {shape.icon}
      </span>
    ))}
  </div>
);
