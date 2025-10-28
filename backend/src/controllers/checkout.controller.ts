import type { Request, Response } from 'express';
import type { CheckoutInput } from '../validation/checkout.schema';
import { cartService } from '../services/cart.service';
import { prisma } from '../db/client';

const getUserId = (req: Request) => {
  const cookieUser = req.cookies?.['x-user-id'];
  return typeof cookieUser === 'string' && cookieUser.length > 0 ? cookieUser : 'demo';
};

const buildReceiptCode = (orderId: string) => `RECEIPT-${orderId.slice(-6).toUpperCase()}`;

export const checkout = async (
  req: Request<unknown, unknown, CheckoutInput>,
  res: Response,
) => {
  const userId = getUserId(req);
  const { cartItems, customer } = req.body;

  const { receiptItems, total } = await cartService.validateCartForCheckout(userId, cartItems);

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        userId,
        total,
        customerName: customer.name,
        customerEmail: customer.email,
      },
    });

    await tx.orderItem.createMany({
      data: receiptItems.map((item) => ({
        orderId: createdOrder.id,
        productId: item.productId,
        productName: item.name,
        qty: item.qty,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
    });

    await Promise.all(
      cartItems.map((item) =>
        tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.qty } },
        }),
      ),
    );

    await tx.cartItem.deleteMany({
      where: { userId },
    });

    return createdOrder;
  });

  res.status(200).json({
    orderId: buildReceiptCode(order.id),
    total,
    items: receiptItems,
    customer,
    timestamp: order.createdAt.toISOString(),
  });
};
