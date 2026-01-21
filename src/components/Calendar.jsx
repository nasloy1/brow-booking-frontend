import { useState, useEffect } from 'react';

const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

function Calendar({ selectedDate, onSelectDate, disabledDays = [0] }) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };

  const isToday = (day) => {
    return day === today.getDate() &&
           currentMonth === today.getMonth() &&
           currentYear === today.getFullYear();
  };

  const isPast = (day) => {
    const date = new Date(currentYear, currentMonth, day);
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return date < todayStart;
  };

  const isDisabled = (day) => {
    const date = new Date(currentYear, currentMonth, day);
    return disabledDays.includes(date.getDay());
  };

  const isSelected = (day) => {
    if (!selectedDate) return false;
    const dateStr = formatDate(currentYear, currentMonth, day);
    return dateStr === selectedDate;
  };

  const formatDate = (year, month, day) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const handleDayClick = (day) => {
    if (isPast(day) || isDisabled(day)) return;
    const dateStr = formatDate(currentYear, currentMonth, day);
    onSelectDate(dateStr);
  };

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const canGoPrev = () => {
    if (currentYear > today.getFullYear()) return true;
    if (currentYear === today.getFullYear() && currentMonth > today.getMonth()) return true;
    return false;
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
  const days = [];

  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    days.push(<div key={`empty-${i}`} className="calendar-day" />);
  }

  // Days of month
  for (let day = 1; day <= daysInMonth; day++) {
    const disabled = isPast(day) || isDisabled(day);
    const selected = isSelected(day);
    const todayClass = isToday(day);

    days.push(
      <button
        key={day}
        className={`calendar-day ${selected ? 'selected' : ''} ${todayClass ? 'today' : ''}`}
        disabled={disabled}
        onClick={() => handleDayClick(day)}
      >
        {day}
      </button>
    );
  }

  return (
    <div className="calendar">
      <div className="calendar-header">
        <h3>{MONTHS[currentMonth]} {currentYear}</h3>
        <div className="calendar-nav">
          <button onClick={prevMonth} disabled={!canGoPrev()}>‹</button>
          <button onClick={nextMonth}>›</button>
        </div>
      </div>

      <div className="calendar-weekdays">
        {WEEKDAYS.map(day => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="calendar-days">
        {days}
      </div>
    </div>
  );
}

export default Calendar;
