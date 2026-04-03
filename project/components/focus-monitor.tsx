'use client';

import { useEffect, useState } from 'react';
import { Sprout, AlertCircle } from 'lucide-react';

interface FocusMonitorProps {
  taskTitle: string | undefined;
  timeLeft: number;
  totalDuration: number; // in seconds
  isFocusActive: boolean;
}

export function FocusMonitor({ taskTitle, timeLeft, totalDuration, isFocusActive }: FocusMonitorProps) {
  const [isTabActive, setIsTabActive] = useState(true);
  const originalTitle = "Sutra Scheduler";

  useEffect(() => {
    const handleVisibilityChange = () => {
      const isVisible = document.visibilityState === 'visible';
      setIsTabActive(isVisible);
      
      if (!isVisible && isFocusActive) {
        document.title = "⚠️ Your Focus is slipping - Come back.";
      } else {
        document.title = originalTitle;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.title = originalTitle;
    };
  }, [isFocusActive]);

  if (!isFocusActive) return null;

  const burnPercentage = (timeLeft / totalDuration) * 100;

  return (
    <div className="fixed bottom-8 right-8 z-40 max-w-xs w-full">
      <div className={`
        bg-card/90 backdrop-blur-xl border-2 p-4 rounded-2xl shadow-2xl transition-all duration-500
        ${isTabActive ? 'border-primary/20' : 'border-destructive/40 animate-pulse'}
      `}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`
              p-2 rounded-lg transition-colors duration-500
              ${isTabActive ? 'bg-primary/10' : 'bg-destructive/10'}
            `}>
              {isTabActive ? (
                <Sprout className="w-5 h-5 text-primary animate-bounce" />
              ) : (
                <AlertCircle className="w-5 h-5 text-destructive" />
              )}
            </div>
            <span className={`text-sm font-bold tracking-tight ${isTabActive ? 'text-foreground' : 'text-destructive'}`}>
              {isTabActive ? 'Sankalpa Bloom' : 'Mirror of Truth'}
            </span>
          </div>
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
            {isTabActive ? 'On Task' : 'Distracted'}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <p className="text-xs text-muted-foreground font-medium truncate max-w-[150px]">
              {taskTitle}
            </p>
            <p className="text-[10px] font-mono text-primary font-bold">
              {Math.round(burnPercentage)}% Energy
            </p>
          </div>
          
          <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ease-linear ${
                isTabActive ? 'bg-primary' : 'bg-destructive'
              }`}
              style={{ width: `${burnPercentage}%` }}
            />
          </div>
          
          {!isTabActive && (
            <p className="text-[10px] text-destructive font-bold text-center mt-2 animate-bounce">
              COME BACK TO YOUR INTENT
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
