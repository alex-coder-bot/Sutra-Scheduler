'use client';

import { Task, supabase } from '@/lib/supabase';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader as Loader2, Zap, Coffee, Trash2, Clock, Target, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface BacklogProps {
  tasks: Task[];
  onTaskDeleted: (taskId: string) => void;
  isLoading: boolean;
}

export function Backlog({ tasks, onTaskDeleted, isLoading }: BacklogProps) {
  const handleDelete = async (taskId: string) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) {
      toast.error('Failed to delete task');
      console.error(error);
    } else {
      toast.success('Task deleted');
      onTaskDeleted(taskId);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border p-12 text-center shadow-sm">
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-secondary/50 rounded-full">
            <Sparkles className="w-8 h-8 text-primary/60" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              No Tasks Yet
            </h3>
            <p className="text-muted-foreground">
              Create your first intent to get started
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onDelete={handleDelete} />
      ))}
    </div>
  );
}

function TaskCard({ task, onDelete }: { task: Task; onDelete: (id: string) => void }) {
  const isHighEnergy = task.energy_level === 'High';
  const deadline = new Date(task.deadline);
  const now = new Date();
  const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
  const isUrgent = hoursUntilDeadline < 24 && hoursUntilDeadline > 0;
  const isOverdue = hoursUntilDeadline < 0;

  return (
    <Card className="bg-card border-border hover:border-primary/40 transition-all group shadow-sm hover:shadow-md">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className={`
              p-2 rounded-lg shrink-0
              ${isHighEnergy ? 'bg-primary/10' : 'bg-secondary'}
            `}>
              {isHighEnergy ? (
                <Zap className="w-5 h-5 text-primary" />
              ) : (
                <Coffee className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-foreground mb-1 line-clamp-2">
                {task.title}
              </h4>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(task.id)}
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span>{task.duration}m</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Target className="w-3.5 h-3.5" />
              <span>Cmplx: {task.complexity}</span>
            </div>
          </div>

          <div className={`
            p-3 rounded-lg text-xs
            ${isOverdue
              ? 'bg-destructive/10 border border-destructive/20 text-destructive'
              : isUrgent
              ? 'bg-accent/20 border border-accent/40 text-accent-foreground'
              : 'bg-secondary/50 border border-border/50 text-muted-foreground'
            }
          `}>
            <div className="font-bold mb-1 uppercase tracking-wider">
              {isOverdue ? 'Overdue' : isUrgent ? 'Urgent' : 'Deadline'}
            </div>
            <div className="font-medium">
              {format(deadline, 'MMM dd, yyyy • HH:mm')}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {task.is_core_intent && (
              <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 text-[10px] uppercase">
                Core
              </Badge>
            )}
            <Badge variant="outline" className="border-border text-muted-foreground bg-secondary/30 text-[10px] uppercase">
              {task.energy_level}
            </Badge>
          </div>
        </div>
      </div>
    </Card>
  );
}
