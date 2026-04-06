import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from 'date-fns';
import { motion } from 'framer-motion';

const CalendarPreview = ({ tasks = [] }) => {
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Simplified logic for showing status dots
  const getStatus = (day) => {
    const dayTasks = tasks.filter(t => t.dueDate && isSameDay(new Date(t.dueDate), day));
    if (dayTasks.length === 0) return null;
    const completed = dayTasks.every(t => t.completed);
    const someDone = dayTasks.some(t => t.completed);
    if (completed) return 'emerald';
    if (someDone) return 'amber';
    return isToday(day) ? 'indigo' : 'rose';
  };

  return (
    <div style={{ padding: '4px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--slate)', textTransform: 'uppercase' }}>
          {format(today, 'MMMM yyyy')}
        </h3>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
          <div key={d} style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 4 }}>{d}</div>
        ))}
        {days.map((day, i) => {
          const status = getStatus(day);
          return (
            <div 
              key={i} 
              className={`calendar-day ${isToday(day) ? 'is-today' : ''}`}
              style={{ 
                aspectRatio: '1/1', 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                justifyContent: 'center',
                borderRadius: '8px',
                background: isToday(day) ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                border: isToday(day) ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
                position: 'relative'
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 500, color: isSameMonth(day, today) ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                {format(day, 'd')}
              </span>
              {status && (
                <div 
                  style={{ 
                    width: '4px', height: '4px', borderRadius: '50%', 
                    background: `var(--${status})`, 
                    marginTop: '2px',
                    boxShadow: `0 0 8px var(--${status})`
                  }} 
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarPreview;
