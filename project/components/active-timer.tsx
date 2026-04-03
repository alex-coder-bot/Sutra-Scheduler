'use client';

import { ScheduledTask } from '@/lib/supabase';
import { Timer, Zap, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ActiveTimerProps {
  task: ScheduledTask | null;
  timeLeft: number;
}

export function ActiveTimer({ task, timeLeft }: ActiveTimerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (task) {
      setIsVisible(true);
    } else {
      const timer = setTimeout(() => setIsVisible(false), 500);
      return () => clearTimeout(timer);
    }
  }, [task]);

  if (!task && !isVisible) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = task ? (1 - timeLeft / (task.duration * 60)) * 100 : 0;

  return (
    <div 
      className={`
        fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] transform
        ${task ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}
        w-[calc(100vw-2rem)] max-w-[400px]
      `}
    >
      <div className={`
        bg-card/90 backdrop-blur-2xl border border-primary/20 shadow-2xl rounded-[2.5rem] px-5 py-3 
        flex items-center gap-4 transition-all duration-500
        hover:scale-[1.02] active:scale-95 group
      `}>
        <div className="relative flex items-center justify-center shrink-0">
          <svg className="w-10 h-10 -rotate-90">
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-primary/10"
            />
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={113}
              strokeDashoffset={113 - (113 * progress) / 100}
              className="text-primary transition-all duration-1000 ease-linear"
              strokeLinecap="round"
            />
          </svg>
          <Timer className="absolute w-4 h-4 text-primary group-hover:animate-pulse" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[9px] uppercase tracking-[0.2em] text-primary/60 font-bold mb-0.5">
            Current Flow
          </p>
          <h4 className="text-foreground font-bold truncate text-sm leading-tight">
            {task?.title || 'Completing Task...'}
          </h4>
        </div>

        <div className="flex items-center gap-3 pl-4 border-l border-primary/10 shrink-0">
          <div className="text-right">
            <p className="text-xl font-mono font-black text-primary leading-none tracking-tighter">
              {formatTime(timeLeft)}
            </p>
          </div>
          {task?.energy_level === 'High' && (
            <div className="p-1.5 bg-primary/10 rounded-xl hidden xs:block">
              <Zap className="w-4 h-4 text-primary" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
