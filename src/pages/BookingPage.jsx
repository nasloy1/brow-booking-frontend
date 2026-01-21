import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../hooks/useApi';
import { useTelegram } from '../hooks/useTelegram';
import Calendar from '../components/Calendar';

function BookingPage({ onSuccess }) {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { hapticFeedback, showAlert, showConfirm } = useTelegram();

  const [service, setService] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadService();
  }, [serviceId]);

  useEffect(() => {
    if (selectedDate) {
      loadSlots(selectedDate);
    }
  }, [selectedDate, serviceId]);

  const loadService = async () => {
    try {
      const data = await api.get(`/services/${serviceId}`);
      setService(data);
    } catch (error) {
      showAlert('Услуга не найдена');
      navigate('/services');
    } finally {
      setLoading(false);
    }
  };

  const loadSlots = async (date) => {
    setSlotsLoading(true);
    setSelectedTime(null);
    try {
      const data = await api.get(`/schedule/slots/${date}?serviceId=${serviceId}`);
      setSlots(data.slots || []);
    } catch (error) {
      console.error('Error loading slots:', error);
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleDateSelect = (date) => {
    hapticFeedback('selection');
    setSelectedDate(date);
  };

  const handleTimeSelect = (time) => {
    hapticFeedback('selection');
    setSelectedTime(time);
  };

  const handleSubmit = async () => {
    if (!selectedDate || !selectedTime) {
      showAlert('Выберите дату и время');
      return;
    }

    const confirmed = await showConfirm(
      `Подтвердить запись?\n\n${service.name}\n${formatDate(selectedDate)} в ${selectedTime}\n${service.price} ₽`
    );

    if (!confirmed) return;

    setSubmitting(true);
    try {
      await api.post('/bookings', {
        serviceId: parseInt(serviceId),
        date: selectedDate,
        time: selectedTime
      });

      hapticFeedback('notification', 'success');
      showAlert('Запись успешно создана!');

      if (onSuccess) onSuccess();
      navigate('/my-bookings');
    } catch (error) {
      hapticFeedback('notification', 'error');
      showAlert(error.message || 'Ошибка при создании записи');
    } finally {
      setSubmitting(false);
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

  if (loading) {
    return (
      <div className="page">
        <div className="loading-screen" style={{ minHeight: '300px' }}>
          <div className="loader"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Запись</h1>

      {/* Selected Service */}
      <div className="card">
        <div className="card-title">{service.name}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
          <span style={{ color: 'var(--tg-theme-hint-color)' }}>
            {service.duration} мин
          </span>
          <span style={{ fontWeight: '600', color: 'var(--primary)' }}>
            {service.price} ₽
          </span>
        </div>
      </div>

      {/* Calendar */}
      <Calendar
        selectedDate={selectedDate}
        onSelectDate={handleDateSelect}
        disabledDays={[0]} // Воскресенье выходной
      />

      {/* Time Slots */}
      {selectedDate && (
        <div className="card">
          <div className="card-title">Выберите время</div>
          <p style={{ fontSize: '14px', color: 'var(--tg-theme-hint-color)', marginBottom: '12px' }}>
            {formatDate(selectedDate)}
          </p>

          {slotsLoading ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <div className="loader" style={{ margin: '0 auto' }}></div>
            </div>
          ) : slots.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--tg-theme-hint-color)' }}>
              Нет доступных слотов на этот день
            </p>
          ) : (
            <div className="time-slots">
              {slots.map(slot => (
                <button
                  key={slot.time}
                  className={`time-slot ${selectedTime === slot.time ? 'selected' : ''}`}
                  disabled={!slot.available}
                  onClick={() => handleTimeSelect(slot.time)}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Submit Button */}
      {selectedDate && selectedTime && (
        <button
          className="btn btn-primary btn-full"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? 'Создание записи...' : 'Записаться'}
        </button>
      )}
    </div>
  );
}

export default BookingPage;
