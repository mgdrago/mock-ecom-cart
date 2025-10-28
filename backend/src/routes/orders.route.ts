import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { getOrders } from '../controllers/orders.controller';

const router = Router();

router.get('/', asyncHandler(getOrders));

export default router;
