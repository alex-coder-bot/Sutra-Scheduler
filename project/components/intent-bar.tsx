'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { Plus, Loader as Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface IntentBarProps {
  onTaskCreated: () => void;
}

export function IntentBar({ onTaskCreated }: IntentBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(60);
  const [complexity, setComplexity] = useState([5]);
  const [energyLevel, setEnergyLevel] = useState<'High' | 'Low'>('High');
  const [deadline, setDeadline] = useState('');
  const [isCoreIntent, setIsCoreIntent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !deadline) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsCreating(true);

    const { error } = await supabase.from('tasks').insert({
      title,
      duration,
      complexity: complexity[0],
      energy_level: energyLevel,
      deadline: new Date(deadline).toISOString(),
      is_core_intent: isCoreIntent,
    });

    if (error) {
      toast.error('Failed to create task');
      console.error(error);
    } else {
      toast.success('Task created successfully');
      setTitle('');
      setDuration(60);
      setComplexity([5]);
      setEnergyLevel('High');
      setDeadline('');
      setIsCoreIntent(false);
      setIsOpen(false);
      onTaskCreated();
    }

    setIsCreating(false);
  };

  return (
    <div className="relative">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <button className="w-full bg-card/60 backdrop-blur-md border border-border rounded-3xl px-8 py-6 text-left hover:bg-card/80 hover:border-primary/30 transition-all group shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-5">
                <div className="p-3 bg-primary/10 rounded-2xl group-hover:bg-primary/20 transition-colors">
                  <Plus className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-foreground font-bold text-lg">What's your intent today?</p>
                  <p className="text-muted-foreground text-sm mt-0.5">
                    Tell me your goal, and I'll orchestrate your time
                  </p>
                </div>
              </div>
              <div className="hidden sm:block text-muted-foreground/60 text-sm font-medium">
                Click to add
              </div>
            </div>
          </button>
        </SheetTrigger>

        <SheetContent className="bg-card/95 backdrop-blur-xl border-border sm:max-w-md overflow-y-auto">
          <SheetHeader className="mb-8">
            <SheetTitle className="text-2xl font-bold text-foreground">Create New Intent</SheetTitle>
            <SheetDescription className="text-muted-foreground text-base">
              The agent will optimize this task into your flow
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-3">
              <Label htmlFor="title" className="text-foreground font-semibold">
                Task Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Study for algorithms exam"
                className="bg-secondary/30 border-border text-foreground placeholder:text-muted-foreground/50 h-12 rounded-xl focus:ring-primary/20"
                required
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="duration" className="text-foreground font-semibold flex justify-between">
                <span>Duration</span>
                <span className="text-primary font-mono">{duration} minutes</span>
              </Label>
              <Slider
                id="duration"
                min={15}
                max={240}
                step={15}
                value={[duration]}
                onValueChange={(value) => setDuration(value[0])}
                className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="complexity" className="text-foreground font-semibold flex justify-between">
                <span>Complexity</span>
                <span className="text-primary font-mono">{complexity[0]}/10</span>
              </Label>
              <Slider
                id="complexity"
                min={1}
                max={10}
                step={1}
                value={complexity}
                onValueChange={setComplexity}
                className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
              />
              <p className="text-xs text-muted-foreground font-medium">
                {complexity[0] > 7 ? 'High complexity - Zen Buffer will be added' : 'Standard complexity'}
              </p>
            </div>

            <div className="space-y-3">
              <Label className="text-foreground font-semibold">Energy Level</Label>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant={energyLevel === 'High' ? 'default' : 'outline'}
                  className={energyLevel === 'High'
                    ? 'bg-primary hover:bg-primary/90 text-primary-foreground flex-1 h-12 rounded-xl'
                    : 'border-border text-muted-foreground hover:bg-secondary/50 flex-1 h-12 rounded-xl'
                  }
                  onClick={() => setEnergyLevel('High')}
                >
                  High Energy
                </Button>
                <Button
                  type="button"
                  variant={energyLevel === 'Low' ? 'default' : 'outline'}
                  className={energyLevel === 'Low'
                    ? 'bg-primary hover:bg-primary/90 text-primary-foreground flex-1 h-12 rounded-xl'
                    : 'border-border text-muted-foreground hover:bg-secondary/50 flex-1 h-12 rounded-xl'
                  }
                  onClick={() => setEnergyLevel('Low')}
                >
                  Low Energy
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="deadline" className="text-foreground font-semibold">
                Deadline
              </Label>
              <Input
                id="deadline"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="bg-secondary/30 border-border text-foreground h-12 rounded-xl focus:ring-primary/20"
                required
              />
            </div>

            <div className="flex items-center justify-between p-5 bg-secondary/30 rounded-2xl border border-border">
              <div className="space-y-1">
                <Label htmlFor="core-intent" className="text-foreground font-semibold cursor-pointer">
                  Core Intent
                </Label>
                <p className="text-xs text-muted-foreground">
                  Mark as a priority goal
                </p>
              </div>
              <Switch
                id="core-intent"
                checked={isCoreIntent}
                onCheckedChange={setIsCoreIntent}
                className="data-[state=checked]:bg-primary"
              />
            </div>

            <Button
              type="submit"
              disabled={isCreating}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-14 rounded-2xl text-lg font-bold shadow-sm"
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Orchestrating...
                </>
              ) : (
                'Orchestrate This Intent'
              )}
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
