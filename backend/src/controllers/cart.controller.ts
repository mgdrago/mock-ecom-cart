import type { Request, Response } from 'express';
import type { CartItemInput } from '../validation/cart.schema';
import { cartService } from '../services/cart.service';

const getUserId = (req: Request) => {
  const cookieUser = req.cookies?.['x-user-id'];
  return typeof cookieUser === 'string' && cookieUser.length > 0 ? cookieUser : 'demo';
};

export const getCart = async (req: Request, res: Response) => {
  const userId = getUserId(req);
  const cart = await cartService.getUserCart(userId);
  res.json(cart);
};

export const upsertCartItem = async (
  req: Request<unknown, unknown, CartItemInput>,
  res: Response,
) => {
  const userId = getUserId(req);
  const { productId, qty } = req.body;

  const { action, cartItem } = await cartService.addOrUpdateItem(userId, productId, qty);
  res.status(200).json({ message: action, item: cartItem });
};

export const deleteCartItem = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const userId = getUserId(req);
  const { id: productId } = req.params;

  await cartService.removeItem(userId, productId);
  res.status(204).send();
};
