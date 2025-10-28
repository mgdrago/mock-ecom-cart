import { prisma } from '../db/client';
import { AppError } from '../middlewares/errorHandler';
import { calcLineTotal, calcSubtotal, safeAdd } from '../utils/calcTotal';
import type {
  CartResponseItem,
  CheckoutCartItem,
  CheckoutReceiptItem,
} from '../utils/types';

const includeProduct = {
  include: {
    product: true,
  },
};

export const cartService = {
  async getUserCart(userId: string) {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      ...includeProduct,
      orderBy: { createdAt: 'asc' },
    });

    const items: CartResponseItem[] = cartItems.map((item) => ({
      product: item.product,
      qty: item.qty,
      lineTotal: calcLineTotal(item.product.price, item.qty),
    }));

    return {
      items,
      subtotal: calcSubtotal(items),
    };
  },

  async addOrUpdateItem(userId: string, productId: string, qty: number) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new AppError(404, 'Product not found');
    }
    if (qty < 1) {
      throw new AppError(400, 'Quantity must be at least 1');
    }
    if (qty > product.stock) {
      throw new AppError(400, 'Requested quantity exceeds available stock', {
        requested: qty,
        stock: product.stock,
      });
    }

    const existing = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    const cartItem = existing
      ? await prisma.cartItem.update({
          where: { id: existing.id },
          data: { qty },
        })
      : await prisma.cartItem.create({
          data: {
            userId,
            productId,
            qty,
          },
        });

    return {
      cartItem,
      action: existing ? ('updated' as const) : ('added' as const),
    };
  },

  async removeItem(userId: string, productId: string) {
    const exists = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (!exists) {
      throw new AppError(404, 'Cart item not found');
    }

    await prisma.cartItem.delete({
      where: { id: exists.id },
    });
  },

  async clearCart(userId: string) {
    await prisma.cartItem.deleteMany({ where: { userId } });
  },

  async validateCartForCheckout(userId: string, cartItems: CheckoutCartItem[]) {
    if (cartItems.length === 0) {
      throw new AppError(400, 'Cart is empty');
    }

    const productIds = cartItems.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== cartItems.length) {
      throw new AppError(400, 'One or more products are invalid');
    }

    const receiptItems: CheckoutReceiptItem[] = cartItems.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new AppError(404, 'Product not found during checkout');
      }
      if (item.qty > product.stock) {
        throw new AppError(400, 'Insufficient stock for product', {
          productId: product.id,
          stock: product.stock,
        });
      }

      return {
        productId: product.id,
        name: product.name,
        qty: item.qty,
        unitPrice: product.price,
        lineTotal: calcLineTotal(product.price, item.qty),
      };
    });

    const total = receiptItems.reduce((acc, item) => safeAdd(acc, item.lineTotal), 0);

    return { receiptItems, total };
  },
};
