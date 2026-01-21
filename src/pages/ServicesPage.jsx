import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../hooks/useApi';
import { useTelegram } from '../hooks/useTelegram';

function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { hapticFeedback } = useTelegram();

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const data = await api.get('/services');
      setServices(data);
    } catch (error) {
      console.error('Error loading services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleServiceClick = (serviceId) => {
    hapticFeedback('impact', 'light');
    navigate(`/booking/${serviceId}`);
  };

  const formatDuration = (minutes) => {
    if (minutes < 60) return `${minutes} мин`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours} ч ${mins} мин` : `${hours} ч`;
  };

  if (loading) {
    return (
      <div className="page">
        <h1 className="page-title">Услуги</h1>
        <div className="loading-screen" style={{ minHeight: '200px' }}>
          <div className="loader"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Выберите услугу</h1>

      {services.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💅</div>
          <h3>Услуги не найдены</h3>
          <p>Попробуйте позже</p>
        </div>
      ) : (
        services.map(service => (
          <div
            key={service.id}
            className="service-card"
            onClick={() => handleServiceClick(service.id)}
          >
            <div className="service-info">
              <h3>{service.name}</h3>
              <p>{service.description}</p>
            </div>
            <div className="service-price">
              <div className="price">{service.price} ₽</div>
              <div className="duration">{formatDuration(service.duration)}</div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default ServicesPage;
