import request from 'supertest';
import { prisma } from '../db/client';
import { app } from '../app';

const userCookie = ['x-user-id=test-user'];

describe('Cart API', () => {
  it('allows adding and updating cart items within stock limits', async () => {
    const product = await prisma.product.findFirst();
    if (!product) {
      throw new Error('Expected seeded product to exist');
    }

    const addResponse = await request(app)
      .post('/api/cart')
      .set('Cookie', userCookie)
      .send({ productId: product.id, qty: 2 });

    expect(addResponse.status).toBe(200);
    expect(addResponse.body.message).toBe('added');

    const cartResponse = await request(app).get('/api/cart').set('Cookie', userCookie);

    expect(cartResponse.status).toBe(200);
    expect(cartResponse.body.items).toHaveLength(1);
    expect(cartResponse.body.subtotal).toBe(product.price * 2);

    const updateResponse = await request(app)
      .post('/api/cart')
      .set('Cookie', userCookie)
      .send({ productId: product.id, qty: 3 });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.message).toBe('updated');
  });

  it('rejects quantities beyond available stock', async () => {
    const product = await prisma.product.findFirst();
    if (!product) {
      throw new Error('Expected seeded product to exist');
    }

    const response = await request(app)
      .post('/api/cart')
      .set('Cookie', userCookie)
      .send({ productId: product.id, qty: product.stock + 1 });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Requested quantity exceeds available stock');
  });

  it('removes items from the cart', async () => {
    const product = await prisma.product.findFirst();
    if (!product) {
      throw new Error('Expected seeded product to exist');
    }

    await request(app)
      .post('/api/cart')
      .set('Cookie', userCookie)
      .send({ productId: product.id, qty: 1 });

    const deleteResponse = await request(app)
      .delete(`/api/cart/${product.id}`)
      .set('Cookie', userCookie);

    expect(deleteResponse.status).toBe(204);

    const cartResponse = await request(app).get('/api/cart').set('Cookie', userCookie);
    expect(cartResponse.body.items).toHaveLength(0);
    expect(cartResponse.body.subtotal).toBe(0);
  });
});
