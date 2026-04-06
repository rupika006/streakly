import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Calendar from 'react-calendar';
import { progressAPI } from '../services/api';
import { format, isSameDay } from 'date-fns';
import GlassCard from '../components/common/GlassCard';
import { FiCalendar, FiClock, FiCheckCircle, FiInfo, FiActivity } from 'react-icons/fi';

export default function CalendarPage() {
  const [value, setValue] = useState(new Date());
  const [calendarMap, setCalendarMap] = useState({});
  const [loading, setLoading] = useState(true);

  const loadCalendar = async (date) => {
    setLoading(true);
    try {
      const { data } = await progressAPI.getCalendar({
        month: date.getMonth() + 1,
        year: date.getFullYear(),
      });
      setCalendarMap(data.calendarMap || {});
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCalendar(value); }, []);

  const handleMonthChange = ({ activeStartDate }) => loadCalendar(activeStartDate);

  const tileContent = ({ date, view }) => {
    if (view !== 'month') return null;
    const key = format(date, 'yyyy-MM-dd');
    const info = calendarMap[key];
    if (!info) return null;
    return (
      <div 
        className={`cal-dot cal-dot-${info.status === 'green' ? 'emerald' : info.status === 'yellow' ? 'amber' : 'rose'}`} 
        style={{ width: 6, height: 6, borderRadius: '50%', background: `var(--${info.status === 'green' ? 'emerald' : info.status === 'yellow' ? 'amber' : 'rose'})`, margin: '4px auto 0', boxShadow: `0 0 8px var(--${info.status === 'green' ? 'emerald' : info.status === 'yellow' ? 'amber' : 'rose'})` }}
      />
    );
  };

  const selectedDateKey = format(value, 'yyyy-MM-dd');
  const selectedDayInfo = calendarMap[selectedDateKey];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }} className="animate-slide-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900 }}>Productivity Log</h1>
          <p style={{ color: 'var(--slate)', fontSize: 16 }}>Your consistency visualized across time.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, background: 'rgba(16,185,129,0.1)', color: 'var(--emerald)', padding: '8px 16px', borderRadius: 12, fontWeight: 600 }}>
             <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--emerald)' }} /> 100%
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, background: 'rgba(245,158,11,0.1)', color: 'var(--amber)', padding: '8px 16px', borderRadius: 12, fontWeight: 600 }}>
             <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--amber)' }} /> Partial
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, background: 'rgba(244,63,94,0.1)', color: 'var(--rose)', padding: '8px 16px', borderRadius: 12, fontWeight: 600 }}>
             <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--rose)' }} /> Missed
           </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(400px, 1fr) 340px', gap: 32, alignItems: 'start' }}>
        {/* Main Calendar Card */}
        <GlassCard style={{ padding: 32 }}>
          {loading && <div className="skeleton" style={{ height: 4, marginBottom: 20 }} />}
          <Calendar
            onChange={setValue}
            value={value}
            tileContent={tileContent}
            onActiveStartDateChange={handleMonthChange}
            showNeighboringMonth={false}
            className="premium-calendar"
          />
        </GlassCard>

        {/* Sidebar Insights */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Selected Day Detail */}
          <GlassCard style={{ padding: 24 }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(99,102,241,0.1)', color: 'var(--indigo)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FiCalendar size={20} /></div>
                <div>
                   <div style={{ fontSize: 16, fontWeight: 800 }}>{format(value, 'MMM d, yyyy')}</div>
                   <div style={{ fontSize: 12, color: 'var(--slate)' }}>{format(value, 'EEEE')}</div>
                </div>
             </div>

             {selectedDayInfo ? (
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                   <div style={{ fontSize: 48, fontWeight: 900, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                     {selectedDayInfo.completionRate}%
                   </div>
                   <div style={{ fontSize: 12, color: 'var(--slate)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginTop: 4 }}>Daily Completion</div>
                   
                   <div style={{ position: 'relative', height: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden', marginTop: 24 }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedDayInfo.completionRate}%` }}
                        transition={{ duration: 1 }}
                        style={{ height: '100%', background: selectedDayInfo.status === 'green' ? 'var(--gradient-success)' : 'var(--gradient-primary)', borderRadius: 4 }}
                      />
                   </div>
                </div>
             ) : (
                <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--slate)' }}>
                   <FiInfo size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
                   <p>No activity recorded for this day.</p>
                </div>
             )}
          </GlassCard>

          {/* Monthly Summary */}
          <GlassCard style={{ padding: 24 }}>
             <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
               <FiActivity size={16} /> Monthly Summary
             </h3>
             <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: 'Perfect Days', val: Object.values(calendarMap).filter(d => d.status === 'green').length, color: 'var(--emerald)' },
                  { label: 'Partial Success', val: Object.values(calendarMap).filter(d => d.status === 'yellow').length, color: 'var(--amber)' },
                  { label: 'Missed Targets', val: Object.values(calendarMap).filter(d => d.status === 'red').length, color: 'var(--rose)' },
                ].map(({ label, val, color }) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <span style={{ fontSize: 14, color: 'var(--slate)' }}>{label}</span>
                     <span style={{ fontSize: 16, fontWeight: 800, color }}>{val}</span>
                  </div>
                ))}
             </div>
             
             <div style={{ marginTop: 24, padding: 16, background: 'rgba(99,102,241,0.05)', borderRadius: 12, fontSize: 13, color: 'var(--slate)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--indigo)' }}>Pro Tip:</strong> consistency over intensity. Aim for 3 consecutive perfect days to double your habit score!
             </div>
          </GlassCard>
        </div>
      </div>

      <style>{`
        .premium-calendar { border: none !important; width: 100% !important; background: transparent !important; }
        .react-calendar__navigation { margin-bottom: 24px !important; }
        .react-calendar__navigation button { color: var(--text-primary) !important; font-size: 16px !important; font-weight: 700 !important; }
        .react-calendar__navigation button:hover { background: rgba(255,255,255,0.05) !important; border-radius: 8px; }
        .react-calendar__month-view__weekdays { text-transform: uppercase !important; font-size: 11px !important; font-weight: 800 !important; color: var(--slate) !important; margin-bottom: 12px; }
        .react-calendar__tile { height: 80px !important; display: flex !important; flex-direction: column !important; align-items: center !important; gap: 4px; padding: 12px 0 !important; border-radius: 12px !important; color: var(--text-primary) !important; transition: all 0.2s !important; }
        .react-calendar__tile--now { background: rgba(99,102,241,0.1) !important; font-weight: 800; }
        .react-calendar__tile--active { background: var(--indigo) !important; color: white !important; box-shadow: 0 8px 24px rgba(99,102,241,0.3); }
        .react-calendar__tile:hover:not(.react-calendar__tile--active) { background: rgba(255,255,255,0.05) !important; }
        .react-calendar__month-view__days__tile--neighboringMonth { opacity: 0.3; }
      `}</style>
    </div>
  );
}
