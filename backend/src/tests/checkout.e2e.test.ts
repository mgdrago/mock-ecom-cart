import request from 'supertest';
import { prisma } from '../db/client';
import { app } from '../app';

const userCookie = ['x-user-id=test-user'];

describe('Checkout API', () => {
  it('creates an order receipt, clears the cart, and decrements stock', async () => {
    const product = await prisma.product.findFirst();
    if (!product) {
      throw new Error('Expected seeded product to exist');
    }
    const qty = Math.min(2, product.stock);

    await request(app)
      .post('/api/cart')
      .set('Cookie', userCookie)
      .send({ productId: product.id, qty });

    const checkoutResponse = await request(app)
      .post('/api/checkout')
      .set('Cookie', userCookie)
      .send({
        cartItems: [{ productId: product.id, qty }],
        customer: { name: 'Akash', email: 'a@example.com' },
      });

    expect(checkoutResponse.status).toBe(200);
    expect(typeof checkoutResponse.body.orderId).toBe('string');
    expect(checkoutResponse.body.items[0]).toMatchObject({
      name: product.name,
      qty,
      unitPrice: product.price,
      lineTotal: product.price * qty,
    });
    expect(checkoutResponse.body.total).toBe(product.price * qty);
    expect(checkoutResponse.body.customer).toEqual({
      name: 'Akash',
      email: 'a@example.com',
    });

    const cartResponse = await request(app).get('/api/cart').set('Cookie', userCookie);
    expect(cartResponse.body.items).toHaveLength(0);
    expect(cartResponse.body.subtotal).toBe(0);

    const updatedProduct = await prisma.product.findUnique({ where: { id: product.id } });
    expect(updatedProduct?.stock).toBe(product.stock - qty);

    const ordersResponse = await request(app).get('/api/orders').set('Cookie', userCookie);
    expect(ordersResponse.status).toBe(200);
    expect(Array.isArray(ordersResponse.body)).toBe(true);
    expect(ordersResponse.body[0]).toMatchObject({
      orderCode: checkoutResponse.body.orderId,
      total: checkoutResponse.body.total,
      customer: checkoutResponse.body.customer,
    });
    expect(ordersResponse.body[0].items[0]).toMatchObject({
      productId: product.id,
      name: product.name,
      qty,
      lineTotal: product.price * qty,
    });
  });
});
