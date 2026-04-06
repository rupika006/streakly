import { useEffect, useRef } from 'react';
import { tasksAPI } from '../services/api';
import toast from 'react-hot-toast';
import { isPast, isWithinInterval, addHours, subMinutes, differenceInMinutes } from 'date-fns';

export default function NotificationCenter() {
  const notifiedTasks = useRef(new Set());

  useEffect(() => {
    const checkDeadlines = async () => {
      try {
        const { data } = await tasksAPI.getAll({ completed: false });
        const tasks = data.tasks || [];
        const now = new Date();

        tasks.forEach(task => {
          if (!task.dueDate) return;
          const dueDate = new Date(task.dueDate);
          const taskId = task._id;

          // 1. Notification for upcoming deadline (within 1 hour)
          if (!notifiedTasks.current.has(`${taskId}_soon`)) {
            const minsLeft = differenceInMinutes(dueDate, now);
            if (minsLeft > 0 && minsLeft <= 60) {
              toast(`⏰ Task "${task.title}" is due in ${minsLeft} minutes!`, {
                icon: '⏳',
                duration: 6000,
              });
              notifiedTasks.current.add(`${taskId}_soon`);
            }
          }

          // 2. Notification for missed deadline
          if (!notifiedTasks.current.has(`${taskId}_missed`)) {
            if (isPast(dueDate)) {
              toast.error(`⚠️ Deadline missed for "${task.title}"!`, {
                duration: 8000,
              });
              notifiedTasks.current.add(`${taskId}_missed`);
            }
          }
        });
      } catch (err) {
        console.error('Failed to check deadlines', err);
      }
    };

    // Check on mount and then every 60 seconds
    checkDeadlines();
    const interval = setInterval(checkDeadlines, 60000);

    return () => clearInterval(interval);
  }, []);

  return null; // This component doesn't render anything
}
