import { Route, Routes, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Products } from './routes/Products';
import { Cart } from './routes/Cart';
import { Checkout } from './routes/Checkout';
import { Orders } from './routes/Orders';
import { Receipt } from './routes/Receipt';
import { AnimatedBackground } from './components/AnimatedBackground';

const App = () => (
  <div className="relative flex min-h-screen flex-col">
    <AnimatedBackground />
    <div className="relative z-10 flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 px-4 py-10 sm:px-6 md:px-10 bg-white/10 backdrop-blur-sm">
        <Routes>
          <Route path="/" element={<Products />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/receipt/:orderId" element={<Receipt />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  </div>
);

export default App;

