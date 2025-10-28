import { Router } from 'express';
import { checkout } from '../controllers/checkout.controller';
import { validate } from '../middlewares/validate';
import { checkoutSchema } from '../validation/checkout.schema';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post('/', validate(checkoutSchema), asyncHandler(checkout));

export default router;
