
export const Footer = () => (
  <footer className="bg-white/70 backdrop-blur-md">
    <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-center text-sm text-slate-500 md:flex-row md:items-center md:justify-between md:text-left">
      <span>© {new Date().getFullYear()} Mock E-Com Cart</span>
      <div className="flex items-center justify-center gap-4">
        <a
          href="https://github.com/"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-slate-600 transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        >
          GitHub
        </a>
        <span className="text-slate-400">Built for Vibe Commerce screening</span>
      </div>
    </div>
  </footer>
);
