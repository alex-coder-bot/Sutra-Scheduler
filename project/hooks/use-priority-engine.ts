'use client';
import { useState, useEffect, useCallback } from 'react';
import { Task, ScheduledTask, supabase } from '@/lib/supabase';

const COLLEGE_BLOCK_START = 9;
const COLLEGE_BLOCK_END = 16;
const DEEP_WORK_START = 16;
const DEEP_WORK_END = 19;
const ZEN_BUFFER_MINUTES = 15;
const HIGH_COMPLEXITY_THRESHOLD = 7;

export function usePriorityEngine(tasks: Task[], onTaskDisplaced?: () => void) {
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledTask[]>([]);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [activeTask, setActiveTask] = useState<ScheduledTask | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0); // in seconds
  const [hasNotifiedStart, setHasNotifiedStart] = useState(false);
  const [hasNotifiedWarning, setHasNotifiedWarning] = useState(false);
  const [isFocusActive, setIsFocusActive] = useState(false);

  // Request notification permission on mount
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Optimization Effect
  useEffect(() => {
    // Filter out [STALE] tasks from the optimized flow
    const pendingTasks = tasks.filter(t => !t.title.startsWith('[STALE]'));
    
    if (pendingTasks.length === 0) {
      setScheduledTasks([]);
      return;
    }

    setIsOptimizing(true);

    const timer = setTimeout(() => {
      const optimized = optimizeSchedule(pendingTasks);
      setScheduledTasks(optimized);
      setIsOptimizing(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [tasks]);

  const displaceTask = useCallback(async (taskId: string) => {
    const taskToDisplace = scheduledTasks.find(t => t.id === taskId);
    if (!taskToDisplace) return;

    // Sankalpa Displacement: Mark as 'Stale' and move back to backlog
    const { error } = await supabase
      .from('tasks')
      .update({ 
        scheduled_start: null,
        title: `[STALE] ${taskToDisplace.title}`,
        updated_at: new Date().toISOString() 
      })
      .eq('id', taskId);

    if (error) {
      console.error('Error displacing task:', error);
    } else if (onTaskDisplaced) {
      onTaskDisplaced();
    }
  }, [scheduledTasks, onTaskDisplaced]);

  const handleNotifications = useCallback((taskTitle: string, seconds: number) => {
    if (typeof window === "undefined" || !("Notification" in window)) return;

    if (Notification.permission === "granted") {
      if (!hasNotifiedStart) {
        new Notification("Sutra Scheduler: Sankalpa Initiated", {
          body: `Focus Period Initiated: ${taskTitle}. This period is non-negotiable.`,
          icon: "/favicon.ico",
          tag: "focus-start",
          requireInteraction: true
        });
        setHasNotifiedStart(true);
      }

      if (seconds <= 300 && !hasNotifiedWarning) {
        new Notification("Sutra Scheduler: Mirror of Truth", {
          body: `5 minutes remaining for: ${taskTitle}. Stay present.`,
          icon: "/favicon.ico",
          tag: "focus-warning"
        });
        setHasNotifiedWarning(true);
      }
    }
  }, [hasNotifiedStart, hasNotifiedWarning]);

  // Timer and Focus Logic
  useEffect(() => {
    const checkActiveTask = () => {
      const now = new Date();
      // Only consider tasks that are in the optimized flow (not STALE)
      const current = scheduledTasks.find(task => {
        if (task.title.includes('Zen Buffer')) return false;
        const start = new Date(task.scheduled_start);
        const end = new Date(task.scheduled_end);
        return now >= start && now < end;
      });

      if (current && (!activeTask || activeTask.id !== current.id)) {
        setActiveTask(current);
        setIsFocusActive(true);
        const end = new Date(current.scheduled_end);
        setTimeLeft(Math.floor((end.getTime() - now.getTime()) / 1000));
        setHasNotifiedStart(false);
        setHasNotifiedWarning(false);
      } else if (!current && activeTask) {
        // If timer reached zero and task isn't complete, displace it
        if (timeLeft <= 0) {
          displaceTask(activeTask.id);
        }
        setActiveTask(null);
        setIsFocusActive(false);
        setTimeLeft(0);
      }
    };

    const interval = setInterval(() => {
      checkActiveTask();
      if (activeTask) {
        const now = new Date();
        const end = new Date(activeTask.scheduled_end);
        const remaining = Math.floor((end.getTime() - now.getTime()) / 1000);
        
        if (remaining <= 0) {
          displaceTask(activeTask.id);
          setActiveTask(null);
          setIsFocusActive(false);
          setTimeLeft(0);
        } else {
          setTimeLeft(remaining);
          handleNotifications(activeTask.title, remaining);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [scheduledTasks, activeTask, timeLeft, displaceTask, handleNotifications]);

  return { scheduledTasks, isOptimizing, activeTask, timeLeft, isFocusActive };
}

function calculatePriority(task: Task): number {
  const now = new Date();
  const deadline = new Date(task.deadline);
  const timeUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (timeUntilDeadline <= 0.1) return 1000;

  const energyValue = task.energy_level === 'High' ? 2.0 : 1.0;
  const priority = (task.complexity * energyValue) / timeUntilDeadline;

  return priority;
}

function isWithinCollegeBlock(date: Date): boolean {
  const hours = date.getHours();
  return hours >= COLLEGE_BLOCK_START && hours < COLLEGE_BLOCK_END;
}

function moveToAfterCollegeBlock(date: Date): Date {
  const newDate = new Date(date);
  newDate.setHours(COLLEGE_BLOCK_END, 0, 0, 0);
  return newDate;
}

function optimizeSchedule(tasks: Task[]): ScheduledTask[] {
  const tasksWithPriority = tasks.map(task => ({
    ...task,
    priority: calculatePriority(task)
  })).sort((a, b) => b.priority - a.priority);

  const scheduled: ScheduledTask[] = [];
  let currentTime = new Date();
  
  if (isWithinCollegeBlock(currentTime)) {
    currentTime = moveToAfterCollegeBlock(currentTime);
  }
  
  const now = new Date();
  if (currentTime < now) {
    currentTime = now;
  }

  for (let i = 0; i < tasksWithPriority.length; i++) {
    const task = tasksWithPriority[i];
    
    if (isWithinCollegeBlock(currentTime)) {
      currentTime = moveToAfterCollegeBlock(currentTime);
    }

    const taskEnd = new Date(currentTime.getTime() + task.duration * 60000);
    
    if (currentTime.getHours() < COLLEGE_BLOCK_START && taskEnd.getHours() >= COLLEGE_BLOCK_START) {
      currentTime = moveToAfterCollegeBlock(currentTime);
    }

    const scheduledStart = new Date(currentTime);
    const scheduledEnd = new Date(currentTime.getTime() + task.duration * 60000);

    scheduled.push({
      ...task,
      scheduled_start: scheduledStart.toISOString(),
      scheduled_end: scheduledEnd.toISOString()
    });

    currentTime = new Date(scheduledEnd);

    if (task.complexity > HIGH_COMPLEXITY_THRESHOLD) {
      const bufferStart = new Date(currentTime);
      currentTime = new Date(currentTime.getTime() + ZEN_BUFFER_MINUTES * 60000);

      if (isWithinCollegeBlock(currentTime)) {
        currentTime = moveToAfterCollegeBlock(currentTime);
      }

      scheduled.push({
        id: `zen-buffer-${i}`,
        title: '🧘 Zen Buffer',
        duration: ZEN_BUFFER_MINUTES,
        complexity: 0,
        energy_level: 'Low',
        deadline: task.deadline,
        is_core_intent: false,
        scheduled_start: bufferStart.toISOString(),
        scheduled_end: currentTime.toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        priority: 0
      });
    }
  }

  return scheduled;
}
