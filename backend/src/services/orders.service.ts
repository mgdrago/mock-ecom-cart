import { prisma } from '../db/client';

export const ordersService = {
  listByUser: (userId: string) =>
    prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
};
