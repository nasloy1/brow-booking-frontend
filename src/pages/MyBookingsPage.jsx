import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../hooks/useApi';
import { useTelegram } from '../hooks/useTelegram';

function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const { hapticFeedback, showConfirm, showAlert } = useTelegram();

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const data = await api.get('/bookings');
      setBookings(data);
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    const confirmed = await showConfirm('Вы уверены, что хотите отменить запись?');
    if (!confirmed) return;

    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      hapticFeedback('notification', 'success');
      loadBookings();
    } catch (error) {
      hapticFeedback('notification', 'error');
      showAlert(error.message || 'Ошибка при отмене записи');
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', {
      weekday: 'short',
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

  const getStatusText = (status) => {
    const statusMap = {
      pending: 'Ожидает',
      confirmed: 'Подтверждено',
      completed: 'Завершено',
      cancelled: 'Отменено'
    };
    return statusMap[status] || status;
  };

  const today = new Date().toISOString().split('T')[0];

  const upcomingBookings = bookings.filter(b =>
    b.date >= today && !['cancelled', 'completed'].includes(b.status)
  );

  const pastBookings = bookings.filter(b =>
    b.date < today || ['cancelled', 'completed'].includes(b.status)
  );

  const displayedBookings = activeTab === 'upcoming' ? upcomingBookings : pastBookings;

  if (loading) {
    return (
      <div className="page">
        <h1 className="page-title">Мои записи</h1>
        <div className="loading-screen" style={{ minHeight: '200px' }}>
          <div className="loader"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Мои записи</h1>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '16px',
        background: 'var(--tg-theme-secondary-bg-color)',
        padding: '4px',
        borderRadius: '12px'
      }}>
        <button
          onClick={() => setActiveTab('upcoming')}
          style={{
            flex: 1,
            padding: '10px',
            border: 'none',
            borderRadius: '10px',
            background: activeTab === 'upcoming' ? 'var(--tg-theme-bg-color)' : 'transparent',
            fontWeight: activeTab === 'upcoming' ? '600' : '400',
            cursor: 'pointer'
          }}
        >
          Предстоящие ({upcomingBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('past')}
          style={{
            flex: 1,
            padding: '10px',
            border: 'none',
            borderRadius: '10px',
            background: activeTab === 'past' ? 'var(--tg-theme-bg-color)' : 'transparent',
            fontWeight: activeTab === 'past' ? '600' : '400',
            cursor: 'pointer'
          }}
        >
          История ({pastBookings.length})
        </button>
      </div>

      {/* Bookings List */}
      {displayedBookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📅</div>
          <h3>
            {activeTab === 'upcoming' ? 'Нет предстоящих записей' : 'История пуста'}
          </h3>
          <p>
            {activeTab === 'upcoming'
              ? 'Запишитесь на процедуру прямо сейчас!'
              : 'Здесь будет история ваших визитов'
            }
          </p>
          {activeTab === 'upcoming' && (
            <Link to="/services" className="btn btn-primary">
              Записаться
            </Link>
          )}
        </div>
      ) : (
        displayedBookings.map(booking => (
          <div key={booking.id} className="booking-card">
            <div className="booking-date">
              <div className="booking-date-icon">
                <span className="day">{getDateParts(booking.date).day}</span>
                <span className="month">{getDateParts(booking.date).month}</span>
              </div>
              <div className="booking-info">
                <h4>{booking.service.name}</h4>
                <p>{formatDate(booking.date)} в {booking.time}</p>
              </div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '12px'
            }}>
              <span className={`booking-status ${booking.status}`}>
                {getStatusText(booking.status)}
              </span>

              {activeTab === 'upcoming' && booking.status !== 'cancelled' && (
                <button
                  onClick={() => handleCancel(booking.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--error)',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  Отменить
                </button>
              )}

              {activeTab === 'past' && booking.status === 'completed' && (
                <span style={{ fontSize: '14px', color: 'var(--success)' }}>
                  +{Math.floor(booking.service.price / 10)} баллов
                </span>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default MyBookingsPage;
