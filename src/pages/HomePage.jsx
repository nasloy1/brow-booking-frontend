import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../hooks/useApi';

function HomePage({ user, loyalty }) {
  const [upcomingBooking, setUpcomingBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUpcomingBooking();
  }, []);

  const loadUpcomingBooking = async () => {
    try {
      const booking = await api.get('/bookings/upcoming');
      setUpcomingBooking(booking);
    } catch (error) {
      console.error('Error loading upcoming booking:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  };

  const getDateParts = (dateStr) => {
    const date = new Date(dateStr);
    return {
      day: date.getDate(),
      month: date.toLocaleDateString('ru-RU', { month: 'short' }).replace('.', '')
    };
  };

  const getLoyaltyCardClass = () => {
    if (!loyalty) return '';
    if (loyalty.level === 'VIP') return 'vip';
    if (loyalty.level === 'Золотой') return 'gold';
    if (loyalty.level === 'Серебряный') return 'silver';
    return '';
  };

  return (
    <div className="page">
      <h1 className="page-title">
        Привет{user?.firstName ? `, ${user.firstName}` : ''}!
      </h1>

      {/* Loyalty Card */}
      {loyalty && (
        <div className={`loyalty-card ${getLoyaltyCardClass()}`}>
          <div className="loyalty-level">{loyalty.level}</div>
          <div className="loyalty-points">
            {loyalty.points} <span>баллов</span>
          </div>
          {loyalty.discount > 0 && (
            <div style={{ fontSize: '14px', opacity: 0.9 }}>
              Ваша скидка: {loyalty.discount}%
            </div>
          )}
          {loyalty.nextLevelName && (
            <>
              <div style={{ fontSize: '12px', marginTop: '12px', opacity: 0.8 }}>
                До уровня "{loyalty.nextLevelName}": {loyalty.nextLevelVisits} визитов
              </div>
              <div className="loyalty-progress">
                <div
                  className="loyalty-progress-bar"
                  style={{
                    width: `${(1 - loyalty.nextLevelVisits / 5) * 100}%`
                  }}
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* Upcoming Booking */}
      {!loading && upcomingBooking && (
        <div className="card">
          <div className="card-title">Ближайшая запись</div>
          <div className="booking-card" style={{ boxShadow: 'none', padding: 0, margin: 0 }}>
            <div className="booking-date">
              <div className="booking-date-icon">
                <span className="day">{getDateParts(upcomingBooking.date).day}</span>
                <span className="month">{getDateParts(upcomingBooking.date).month}</span>
              </div>
              <div className="booking-info">
                <h4>{upcomingBooking.service.name}</h4>
                <p>{formatDate(upcomingBooking.date)} в {upcomingBooking.time}</p>
              </div>
            </div>
            <span className={`booking-status ${upcomingBooking.status}`}>
              {upcomingBooking.status === 'confirmed' ? 'Подтверждено' : 'Ожидает'}
            </span>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <div className="card-title">Быстрые действия</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
          <Link to="/services" className="btn btn-primary btn-full">
            Записаться на процедуру
          </Link>
          <Link to="/my-bookings" className="btn btn-secondary btn-full">
            Мои записи
          </Link>
          <Link to="/loyalty" className="btn btn-outline btn-full">
            Программа лояльности
          </Link>
        </div>
      </div>

      {/* Services Preview */}
      <div className="card">
        <div className="card-title">Наши услуги</div>
        <div className="card-subtitle" style={{ marginBottom: '12px' }}>
          Профессиональное наращивание и уход за бровями
        </div>
        <ul style={{ paddingLeft: '20px', color: 'var(--tg-theme-hint-color)', fontSize: '14px' }}>
          <li>Наращивание бровей</li>
          <li>Коррекция формы</li>
          <li>Окрашивание</li>
          <li>Ламинирование</li>
        </ul>
        <Link to="/services" style={{
          display: 'block',
          marginTop: '12px',
          color: 'var(--primary)',
          textDecoration: 'none',
          fontWeight: '500'
        }}>
          Смотреть все услуги →
        </Link>
      </div>
    </div>
  );
}

export default HomePage;
