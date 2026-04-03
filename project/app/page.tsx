'use client';
import { useState, useEffect } from 'react';
import { Task, supabase } from '@/lib/supabase';
import { IntentBar } from '@/components/intent-bar';
import { Timeline } from '@/components/timeline';
import { Backlog } from '@/components/backlog';
import { ActiveTimer } from '@/components/active-timer';
import { FocusMonitor } from '@/components/focus-monitor';
import { usePriorityEngine } from '@/hooks/use-priority-engine';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles, ListTodo, Leaf } from 'lucide-react';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const handleTaskDisplaced = () => {
    loadTasks();
  };

  const { scheduledTasks, isOptimizing, activeTask, timeLeft, isFocusActive } = usePriorityEngine(tasks, handleTaskDisplaced);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('deadline', { ascending: true });

    if (error) {
      console.error('Error loading tasks:', error);
    } else {
      setTasks(data || []);
    }
    setIsLoading(false);
  };

  const handleTaskCreated = () => {
    loadTasks();
  };

  const handleTaskDeleted = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  return (
    <div className="min-h-screen">
      {/* Active Timer acting as Dynamic Island */}
      <ActiveTimer task={activeTask} timeLeft={timeLeft} />
      
      {/* Focus Monitor for the 'Mirror of Truth' visualization */}
      <FocusMonitor 
        taskTitle={activeTask?.title} 
        timeLeft={timeLeft} 
        totalDuration={activeTask ? activeTask.duration * 60 : 0} 
        isFocusActive={isFocusActive} 
      />

      <div className="relative max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 pt-24">
        <header className="mb-10 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
            <div className="p-3 bg-primary/10 rounded-2xl">
              <Leaf className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-foreground tracking-tight">
                Sutra Scheduler
              </h1>
              <p className="text-muted-foreground text-lg">
                Agentic time orchestration in harmony
              </p>
            </div>
          </div>
        </header>

        <section className="mb-12">
          <IntentBar onTaskCreated={handleTaskCreated} />
        </section>

        <Tabs defaultValue="flow" className="w-full">
          <TabsList className="bg-secondary/50 p-1 mb-8">
            <TabsTrigger
              value="flow"
              className="px-6 py-2.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              The Optimized Flow
            </TabsTrigger>
            <TabsTrigger
              value="backlog"
              className="px-6 py-2.5 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all"
            >
              <ListTodo className="w-4 h-4 mr-2" />
              The Backlog
            </TabsTrigger>
          </TabsList>

          <TabsContent value="flow" className="mt-0 focus-visible:outline-none">
            <Timeline
              scheduledTasks={scheduledTasks}
              isOptimizing={isOptimizing}
              isLoading={isLoading}
            />
          </TabsContent>

          <TabsContent value="backlog" className="mt-0 focus-visible:outline-none">
            <Backlog
              tasks={tasks}
              onTaskDeleted={handleTaskDeleted}
              isLoading={isLoading}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
