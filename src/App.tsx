import React from 'react';
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/layout/CartDrawer';
import { HomePage } from './pages/HomePage';
import { CollectionsPage } from './pages/CollectionsPage';
import { SuitDesignerPage } from './pages/SuitDesignerPage';
import { ShirtDesignerPage } from './pages/ShirtDesignerPage';
import { SmartFitPage } from './pages/SmartFitPage';
import { BookingPage } from './pages/BookingPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPortalPage } from './pages/AccountPortalPage';

const useHashRouting =
  typeof window !== 'undefined' &&
  ((window.location.protocol !== 'http:' && window.location.protocol !== 'https:') ||
    window.location.pathname.endsWith('.html') ||
    window.location.hostname.endsWith('github.io') ||
    import.meta.env.BASE_URL !== '/');

export const App: React.FC = () => {
  const Router = useHashRouting ? HashRouter : BrowserRouter;

  return (
    <AppProvider>
      <Router>
        <Navbar />
        <CartDrawer />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/design/suit" element={<SuitDesignerPage />} />
          <Route path="/design/shirt" element={<ShirtDesignerPage />} />
          <Route path="/smartfit" element={<SmartFitPage />} />
          <Route path="/book" element={<BookingPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/account" element={<AccountPortalPage />} />
        </Routes>
        <Footer />
      </Router>
    </AppProvider>
  );
};

export default App;
