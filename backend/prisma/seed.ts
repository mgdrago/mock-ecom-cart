import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seededProducts = [
  {
    name: 'Classic Sneakers',
    description: 'Comfortable lace-up sneakers designed for all-day wear with breathable materials.',
    price: 149900,
    imageUrl: 'https://picsum.photos/seed/classic-sneakers/600/600',
    stock: 24,
  },
  {
    name: 'Analog Watch',
    description: 'Minimal stainless steel analog watch with genuine leather strap and water resistance.',
    price: 299900,
    imageUrl: 'https://picsum.photos/seed/analog-watch/600/600',
    stock: 18,
  },
  {
    name: 'Wireless Earbuds',
    description: 'Noise cancelling wireless earbuds offering 24-hour battery life and fast charging case.',
    price: 199900,
    imageUrl: 'https://picsum.photos/seed/wireless-earbuds/600/600',
    stock: 35,
  },
  {
    name: 'Canvas Backpack',
    description: 'Durable canvas backpack with padded laptop compartment and weather-resistant finish.',
    price: 159900,
    imageUrl: 'https://picsum.photos/seed/canvas-backpack/600/600',
    stock: 15,
  },
  {
    name: 'Cotton T-Shirt',
    description: 'Soft organic cotton crew-neck t-shirt with relaxed fit for daily casual wear.',
    price: 49900,
    imageUrl: 'https://picsum.photos/seed/cotton-tshirt/600/600',
    stock: 42,
  },
  {
    name: 'Desk Lamp',
    description: 'Adjustable LED desk lamp featuring touch dimmer, warm to cool light temperature modes.',
    price: 79900,
    imageUrl: 'https://picsum.photos/seed/desk-lamp/600/600',
    stock: 20,
  },
  {
    name: 'Insulated Bottle',
    description: 'Stainless steel insulated bottle that keeps beverages hot or cold for up to 12 hours.',
    price: 69900,
    imageUrl: 'https://picsum.photos/seed/insulated-bottle/600/600',
    stock: 30,
  },
  {
    name: 'Fitness Band',
    description: 'Waterproof fitness tracking band with heart rate monitor and sleep analysis.',
    price: 249900,
    imageUrl: 'https://picsum.photos/seed/fitness-band/600/600',
    stock: 28,
  },
];

type FallbackProduct = {
  title: string;
  description: string;
  price: number;
  image: string;
};

const mapFallbackProducts = (products: FallbackProduct[]) =>
  products.slice(0, 8).map((product, index) => ({
    name: product.title,
    description: product.description,
    price: Math.round(product.price * 100),
    imageUrl: `${product.image}?fallback=${index}`,
    stock: 20,
  }));

async function fetchFallbackProducts() {
  try {
    const response = await fetch('https://fakestoreapi.com/products?limit=8');
    if (!response.ok) {
      throw new Error(`Failed fallback fetch: ${response.statusText}`);
    }
    const data = (await response.json()) as FallbackProduct[];
    return mapFallbackProducts(data);
  } catch (error) {
    console.warn('[seed] Fallback fetch failed, continuing without remote data.', error);
    return [];
  }
}

export const seedDatabase = async (client: PrismaClient = prisma) => {
  await client.cartItem.deleteMany();
  await client.orderItem.deleteMany();
  await client.order.deleteMany();
  await client.product.deleteMany();

  try {
    await client.product.createMany({ data: seededProducts });
    console.info('[seed] Seeded mock catalog successfully.');
  } catch (error) {
    console.warn('[seed] Local seed failed, attempting fallback.', error);
    const fallbackProducts = await fetchFallbackProducts();
    if (fallbackProducts.length > 0) {
      await client.product.createMany({ data: fallbackProducts });
      console.info('[seed] Seeded catalog from fallback API.');
    } else {
      throw new Error('Unable to seed database with either local or fallback data.');
    }
  }
};

seedDatabase(prisma)
  .catch((error) => {
    console.error('[seed] Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
