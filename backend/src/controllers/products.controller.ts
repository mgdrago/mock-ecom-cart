import type { Request, Response } from 'express';
import { productsService } from '../services/products.service';

export const getProducts = async (_req: Request, res: Response) => {
  const products = await productsService.list();
  res.json(products);
};
