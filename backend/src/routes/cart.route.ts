import { Router } from 'express';
import { getCart, upsertCartItem, deleteCartItem } from '../controllers/cart.controller';
import { validate } from '../middlewares/validate';
import { cartItemSchema } from '../validation/cart.schema';
import { productIdParamSchema } from '../validation/products.schema';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/', asyncHandler(getCart));
router.post('/', validate(cartItemSchema), asyncHandler(upsertCartItem));
router.delete('/:id', validate(productIdParamSchema, 'params'), asyncHandler(deleteCartItem));

export default router;
