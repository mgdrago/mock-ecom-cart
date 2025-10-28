import type { Request, Response } from 'express';
import { ordersService } from '../services/orders.service';

const getUserId = (req: Request) => {
  const cookieUser = req.cookies?.['x-user-id'];
  return typeof cookieUser === 'string' && cookieUser.length > 0 ? cookieUser : 'demo';
};

export const getOrders = async (req: Request, res: Response) => {
  const userId = getUserId(req);
  const orders = await ordersService.listByUser(userId);

  res.json(
    orders.map((order) => ({
      id: order.id,
      orderCode: `RECEIPT-${order.id.slice(-6).toUpperCase()}`,
      total: order.total,
      createdAt: order.createdAt.toISOString(),
      customer: {
        name: order.customerName,
        email: order.customerEmail,
      },
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.productName,
        qty: item.qty,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
    })),
  );
};
