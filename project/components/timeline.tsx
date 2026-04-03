'use client';

import { ScheduledTask } from '@/lib/supabase';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader as Loader2, Zap, Coffee, GraduationCap, Sparkles } from 'lucide-react';
import { format } from 'date-fns';

interface TimelineProps {
  scheduledTasks: ScheduledTask[];
  isOptimizing: boolean;
  isLoading: boolean;
}

export function Timeline({ scheduledTasks, isOptimizing, isLoading }: TimelineProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (scheduledTasks.length === 0) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border p-12 text-center shadow-sm">
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-secondary/50 rounded-full">
            <Sparkles className="w-8 h-8 text-primary/60" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Your Flow Awaits
            </h3>
            <p className="text-muted-foreground">
              Add your first intent to begin the orchestration
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="relative">
      {isOptimizing && (
        <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] z-10 rounded-2xl flex items-center justify-center">
          <div className="bg-card border border-primary/20 shadow-lg rounded-xl px-6 py-4 flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
            <span className="text-foreground font-medium">Agent optimizing your flow...</span>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <CollegeBlock />

        <div className="relative pl-8 space-y-6">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/30 via-border to-border" />

          {scheduledTasks.map((task, index) => (
            <TaskCard key={task.id} task={task} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

function CollegeBlock() {
  return (
    <div className="relative pl-8">
      <div className="absolute left-4 top-6 w-0.5 h-16 bg-gradient-to-b from-transparent via-accent/50 to-accent/50" />

      <Card className="bg-gradient-to-br from-accent/10 to-primary/5 border-accent/20 p-6 relative overflow-hidden shadow-sm">
        <div className="relative flex items-start gap-4">
          <div className="p-3 bg-accent/20 rounded-xl">
            <GraduationCap className="w-6 h-6 text-accent-foreground" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-semibold text-foreground">Growth Phase</h3>
              <Badge variant="outline" className="border-accent/40 text-accent-foreground bg-accent/10">
                Non-Negotiable
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mb-3">
              Dedicated time for structured learning
            </p>
            <div className="flex items-center gap-2 text-foreground/70 text-sm font-medium">
              <span className="font-mono">09:00 - 16:00</span>
              <span className="text-accent/50">•</span>
              <span>7 hours</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function TaskCard({ task, index }: { task: ScheduledTask; index: number }) {
  const isZenBuffer = task.title.includes('Zen Buffer');
  const isHighEnergy = task.energy_level === 'High';
  const isGoldenWindow = task.scheduled_start && new Date(task.scheduled_start).getHours() >= 16 && new Date(task.scheduled_start).getHours() < 19;

  return (
    <div className="relative">
      <div className="absolute left-[-1.4rem] top-6 w-3 h-3 rounded-full bg-primary ring-4 ring-background z-10" />

      <Card className={`
        border transition-all hover:shadow-md
        ${isZenBuffer
          ? 'bg-secondary/30 border-border/50'
          : isGoldenWindow
          ? 'bg-gradient-to-br from-primary/10 to-accent/10 border-primary/30'
          : 'bg-card border-border hover:border-primary/40 shadow-sm'
        }
      `}>
        <div className="p-5">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className={`
                p-2 rounded-lg shrink-0
                ${isZenBuffer
                  ? 'bg-muted'
                  : isHighEnergy
                  ? 'bg-primary/10'
                  : 'bg-secondary'
                }
              `}>
                {isZenBuffer ? (
                  <span className="text-lg">🧘</span>
                ) : isHighEnergy ? (
                  <Zap className="w-5 h-5 text-primary" />
                ) : (
                  <Coffee className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-foreground mb-1 truncate">
                  {task.title}
                </h4>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-mono font-medium">
                    {format(new Date(task.scheduled_start), 'HH:mm')} - {format(new Date(task.scheduled_end), 'HH:mm')}
                  </span>
                  <span className="text-border">•</span>
                  <span>{task.duration} min</span>
                  {!isZenBuffer && (
                    <>
                      <span className="text-border">•</span>
                      <span>Complexity {task.complexity}/10</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {!isZenBuffer && (
              <div className="flex gap-2 shrink-0">
                {task.is_core_intent && (
                  <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 text-xs">
                    Core
                  </Badge>
                )}
                {isGoldenWindow && (
                  <Badge variant="outline" className="border-accent/40 text-accent-foreground bg-accent/5 text-xs">
                    Golden Window
                  </Badge>
                )}
              </div>
            )}
          </div>

          {!isZenBuffer && (
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-secondary rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((task.priority / 10) * 100, 100)}%` }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                Priority: {task.priority.toFixed(1)}
              </span>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
