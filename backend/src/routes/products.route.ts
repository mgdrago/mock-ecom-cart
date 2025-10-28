import { Router } from 'express';
import { getProducts } from '../controllers/products.controller';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/', asyncHandler(getProducts));

export default router;
