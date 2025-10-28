import { prisma } from '../db/client';

export const productsService = {
  list: () =>
    prisma.product.findMany({
      orderBy: { name: 'asc' },
    }),
};
