
import { NavLink, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu } from 'lucide-react';
import { useState } from 'react';
import { useCartQuery } from '@/lib/hooks';
import logo from '@/assets/logo.svg';

const navLinks = [
  { to: '/', label: 'Products' },
  { to: '/cart', label: 'Cart' },
  { to: '/orders', label: 'Your Orders' },
];

export const Header = () => {
  const { data: cartData } = useCartQuery();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const itemCount = cartData?.items.reduce((sum, item) => sum + item.qty, 0) ?? 0;

  return (
    <header className="sticky top-0 z-40 bg-white/70 shadow-xl backdrop-blur-2xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
        <NavLink to="/" className="flex items-center gap-3">
          <img src={logo} alt="Mock E-Com Cart" className="h-10 w-10 rounded-2xl shadow-sm" loading="lazy" />
          <div className="flex flex-col leading-tight">
            <span className="text-lg font-semibold text-slate-900">Mock E-Com Cart</span>
            <span className="text-xs uppercase tracking-wide text-slate-500">
              Designed for polished demos
            </span>
          </div>
        </NavLink>
        <nav className="hidden items-center gap-2 rounded-full bg-white/60 p-1 backdrop-blur-xl shadow-inner md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                [
                  'rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white',
                  isActive
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-slate-600 hover:text-primary',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <NavLink
            to="/cart"
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-white/70 text-slate-700 transition hover:-translate-y-0.5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            aria-label={`Cart with ${itemCount} item${itemCount === 1 ? '' : 's'}`}
          >
            <ShoppingCart className="h-5 w-5" aria-hidden />
            {itemCount > 0 ? (
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-white">
                {itemCount}
              </span>
            ) : null}
          </NavLink>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-white/70 text-slate-700 shadow-sm transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white md:hidden"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
      {isMenuOpen ? (
        <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={[
                    'rounded-2xl px-4 py-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white',
                    isActive ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-100',
                  ].join(' ')}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </NavLink>
              );
            })}
          </nav>
        </div>
      ) : null}
    </header>
  );
};
