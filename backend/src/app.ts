import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env';
import productsRoute from './routes/products.route';
import cartRoute from './routes/cart.route';
import checkoutRoute from './routes/checkout.route';
import ordersRoute from './routes/orders.route';
import { notFoundHandler } from './middlewares/notFound';
import { errorHandler } from './middlewares/errorHandler';

export const app = express();

app.use(helmet());
const corsOptions: cors.CorsOptions = {
  credentials: true,
};

if (env.NODE_ENV === 'production') {
  corsOptions.origin = (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    if (env.CORS_ORIGINS.includes('*') || env.CORS_ORIGINS.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  };
} else {
  corsOptions.origin = true;
}

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
app.use(
  morgan(env.NODE_ENV === 'test' ? 'tiny' : 'dev', {
    skip: () => env.NODE_ENV === 'test',
  }),
);

app.get('/health', (_req, res) =>
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  }),
);

app.use('/api/products', productsRoute);
app.use('/api/cart', cartRoute);
app.use('/api/checkout', checkoutRoute);
app.use('/api/orders', ordersRoute);

app.use(notFoundHandler);
app.use(errorHandler);
