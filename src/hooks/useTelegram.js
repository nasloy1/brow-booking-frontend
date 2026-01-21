const tg = window.Telegram?.WebApp;

export function useTelegram() {
  const onClose = () => {
    tg?.close();
  };

  const showAlert = (message) => {
    if (tg) {
      tg.showAlert(message);
    } else {
      alert(message);
    }
  };

  const showConfirm = (message) => {
    return new Promise((resolve) => {
      if (tg) {
        tg.showConfirm(message, resolve);
      } else {
        resolve(confirm(message));
      }
    });
  };

  const hapticFeedback = (type = 'impact', style = 'medium') => {
    if (tg?.HapticFeedback) {
      if (type === 'impact') {
        tg.HapticFeedback.impactOccurred(style);
      } else if (type === 'notification') {
        tg.HapticFeedback.notificationOccurred(style);
      } else if (type === 'selection') {
        tg.HapticFeedback.selectionChanged();
      }
    }
  };

  return {
    tg,
    user: tg?.initDataUnsafe?.user,
    initData: tg?.initData,
    colorScheme: tg?.colorScheme || 'light',
    themeParams: tg?.themeParams || {},
    onClose,
    showAlert,
    showConfirm,
    hapticFeedback
  };
}
