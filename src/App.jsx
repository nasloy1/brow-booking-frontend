import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTelegram } from './hooks/useTelegram';
import { api } from './hooks/useApi';

import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import BookingPage from './pages/BookingPage';
import MyBookingsPage from './pages/MyBookingsPage';
import LoyaltyPage from './pages/LoyaltyPage';
import Navigation from './components/Navigation';

function App() {
  const { tg, user: tgUser } = useTelegram();
  const [user, setUser] = useState(null);
  const [loyalty, setLoyalty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand();
    }

    // Авторизация пользователя
    const initUser = async () => {
      try {
        // Получаем реферальный код из URL
        const urlParams = new URLSearchParams(window.location.search);
        const referralCode = urlParams.get('ref');

        const response = await api.post('/users/auth', { referralCode });
        setUser(response.user);
        setLoyalty(response.loyalty);
      } catch (error) {
        console.error('Auth error:', error);
      } finally {
        setLoading(false);
      }
    };

    initUser();
  }, [tg]);

  const updateLoyalty = async () => {
    try {
      const response = await api.get('/loyalty');
      setLoyalty(response);
    } catch (error) {
      console.error('Error updating loyalty:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Загрузка...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<HomePage user={user} loyalty={loyalty} />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/booking/:serviceId" element={<BookingPage onSuccess={updateLoyalty} />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
          <Route path="/loyalty" element={<LoyaltyPage loyalty={loyalty} onUpdate={updateLoyalty} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Navigation />
      </div>
    </BrowserRouter>
  );
}

export default App;
