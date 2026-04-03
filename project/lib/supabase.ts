import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Task = {
  id: string;
  title: string;
  duration: number;
  complexity: number;
  energy_level: 'High' | 'Low';
  deadline: string;
  is_core_intent: boolean;
  scheduled_start: string | null;
  created_at: string;
  updated_at: string;
};

export type ScheduledTask = Task & {
  priority: number;
  scheduled_start: string;
  scheduled_end: string;
};
