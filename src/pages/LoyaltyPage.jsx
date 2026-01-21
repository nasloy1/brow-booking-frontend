import { useState, useEffect } from 'react';
import { api } from '../hooks/useApi';
import { useTelegram } from '../hooks/useTelegram';

function LoyaltyPage({ loyalty, onUpdate }) {
  const [referralInfo, setReferralInfo] = useState(null);
  const [history, setHistory] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const { hapticFeedback, showAlert } = useTelegram();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [refInfo, historyData, referralsData] = await Promise.all([
        api.get('/loyalty/referral'),
        api.get('/loyalty/history?limit=10'),
        api.get('/loyalty/referrals')
      ]);

      setReferralInfo(refInfo);
      setHistory(historyData);
      setReferrals(referralsData);
    } catch (error) {
      console.error('Error loading loyalty data:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyReferralLink = async () => {
    if (!referralInfo?.referralLink) return;

    try {
      await navigator.clipboard.writeText(referralInfo.referralLink);
      hapticFeedback('notification', 'success');
      showAlert('Ссылка скопирована!');
    } catch (error) {
      // Fallback для старых браузеров
      const textArea = document.createElement('textarea');
      textArea.value = referralInfo.referralLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      showAlert('Ссылка скопирована!');
    }
  };

  const shareReferralLink = () => {
    if (!referralInfo?.referralLink) return;

    const text = `Приглашаю тебя записаться на наращивание бровей! Получи 200 бонусных баллов при первой записи по моей ссылке:`;
    const tg = window.Telegram?.WebApp;

    if (tg) {
      tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(referralInfo.referralLink)}&text=${encodeURIComponent(text)}`);
    } else {
      window.open(`https://t.me/share/url?url=${encodeURIComponent(referralInfo.referralLink)}&text=${encodeURIComponent(text)}`);
    }
  };

  const getLoyaltyCardClass = () => {
    if (!loyalty) return '';
    if (loyalty.level === 'VIP') return 'vip';
    if (loyalty.level === 'Золотой') return 'gold';
    if (loyalty.level === 'Серебряный') return 'silver';
    return '';
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short'
    });
  };

  if (loading) {
    return (
      <div className="page">
        <h1 className="page-title">Программа лояльности</h1>
        <div className="loading-screen" style={{ minHeight: '200px' }}>
          <div className="loader"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Программа лояльности</h1>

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
                    width: `${Math.min(100, (1 - loyalty.nextLevelVisits / 5) * 100)}%`
                  }}
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{loyalty?.totalVisits || 0}</div>
          <div className="stat-label">Визитов</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{loyalty?.referralsCount || 0}</div>
          <div className="stat-label">Приглашено друзей</div>
        </div>
      </div>

      {/* Levels Info */}
      <div className="card">
        <div className="card-title">Уровни</div>
        <div style={{ marginTop: '12px' }}>
          {[
            { name: 'Бронзовый', visits: '0-4', discount: '0%', icon: '🥉' },
            { name: 'Серебряный', visits: '5-9', discount: '5%', icon: '🥈' },
            { name: 'Золотой', visits: '10-19', discount: '10%', icon: '🥇' },
            { name: 'VIP', visits: '20+', discount: '15%', icon: '💎' }
          ].map(level => (
            <div
              key={level.name}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 0',
                borderBottom: '1px solid var(--tg-theme-secondary-bg-color)',
                opacity: loyalty?.level === level.name ? 1 : 0.6
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>{level.icon}</span>
                <div>
                  <div style={{ fontWeight: '500' }}>{level.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--tg-theme-hint-color)' }}>
                    {level.visits} визитов
                  </div>
                </div>
              </div>
              <div style={{ fontWeight: '600', color: 'var(--primary)' }}>
                {level.discount}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Referral Program */}
      <div className="referral-card">
        <div className="card-title">Пригласи друга</div>
        <p style={{ fontSize: '14px', color: 'var(--tg-theme-hint-color)', margin: '8px 0' }}>
          Получи {referralInfo?.bonusForReferrer || 500} баллов за каждого приглашённого друга!
          Друг получит {referralInfo?.bonusForReferred || 200} баллов.
        </p>

        {referralInfo?.referralCode && (
          <>
            <div className="referral-code">
              {referralInfo.referralCode}
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={copyReferralLink}>
                Копировать
              </button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={shareReferralLink}>
                Поделиться
              </button>
            </div>
          </>
        )}
      </div>

      {/* Invited Friends */}
      {referrals.length > 0 && (
        <div className="card">
          <div className="card-title">Приглашённые друзья</div>
          {referrals.map(ref => (
            <div
              key={ref.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid var(--tg-theme-secondary-bg-color)'
              }}
            >
              <span>{ref.firstName}</span>
              <span style={{ color: 'var(--tg-theme-hint-color)', fontSize: '14px' }}>
                {formatDate(ref.joinedAt)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Points History */}
      {history.length > 0 && (
        <div className="card">
          <div className="card-title">История баллов</div>
          <div className="history-list">
            {history.map(item => (
              <div key={item.id} className="history-item">
                <div>
                  <div className="reason">{item.reason}</div>
                  <div className="date">{formatDate(item.createdAt)}</div>
                </div>
                <div className={`points ${item.points > 0 ? 'positive' : 'negative'}`}>
                  {item.points > 0 ? '+' : ''}{item.points}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* How to earn points */}
      <div className="card">
        <div className="card-title">Как заработать баллы?</div>
        <ul style={{
          paddingLeft: '20px',
          marginTop: '12px',
          color: 'var(--tg-theme-hint-color)',
          fontSize: '14px'
        }}>
          <li style={{ marginBottom: '8px' }}>10% от суммы каждой процедуры</li>
          <li style={{ marginBottom: '8px' }}>500 баллов за приглашённого друга</li>
          <li>1 балл = 1 рубль скидки</li>
        </ul>
      </div>
    </div>
  );
}

export default LoyaltyPage;
