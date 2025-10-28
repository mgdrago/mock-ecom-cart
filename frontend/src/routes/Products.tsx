import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { ProductCard } from '@/components/ProductCard';
import { ProductsSkeleton } from '@/components/Skeletons';
import { EmptyState } from '@/components/EmptyState';
import { useProductsQuery } from '@/lib/hooks';

export const Products = () => {
  const [query, setQuery] = useState('');
  const { data, isLoading, isError, refetch, isFetching } = useProductsQuery();

  const filteredProducts = useMemo(() => {
    if (!data) return [];
    if (!query) return data;
    const normalizedQuery = query.toLowerCase();
    return data.filter(
      (product) =>
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery),
    );
  }, [data, query]);

  return (
    <section className="mx-auto w-full max-w-6xl rounded-[2.5rem] bg-white/70 px-4 py-8 shadow-2xl shadow-blue-100/40 backdrop-blur-xl ring-1 ring-white/60 md:px-6 md:py-12">
      <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Featured Products</h1>
          <p className="text-sm text-slate-500">Browse curated picks ready for your mock checkout.</p>
        </div>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products"
          aria-label="Search products"
          className="w-full max-w-xs"
        />
      </header>

      {isLoading || isFetching ? <ProductsSkeleton /> : null}

      {isError ? (
        <EmptyState
          title="Products unavailable"
          description="We could not load products from the server. Please try again."
          actionLabel="Retry"
          onAction={() => refetch()}
          className="mt-10"
        />
      ) : null}

      {!isLoading && !isFetching && !isError ? (
        filteredProducts.length === 0 ? (
          <EmptyState
            title="No products found"
            description="Try a different search to discover more items."
            className="mt-12"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )
      ) : null}
    </section>
  );
};
