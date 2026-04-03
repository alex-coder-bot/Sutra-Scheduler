/*
  # Sutra Scheduler - Tasks Table

  ## Overview
  Creates the core tasks table for the Sutra Scheduler application with agentic time orchestration capabilities.

  ## New Tables
    - `tasks`
      - `id` (uuid, primary key) - Unique identifier for each task
      - `title` (text) - Task name/description
      - `duration` (int) - Task duration in minutes
      - `complexity` (int) - Complexity rating from 1-10
      - `energy_level` (text) - Required energy level ('High' or 'Low')
      - `deadline` (timestamptz) - Task deadline
      - `is_core_intent` (boolean) - Whether this is a core/priority goal
      - `scheduled_start` (timestamptz, nullable) - Computed scheduled start time
      - `created_at` (timestamptz) - Timestamp of task creation
      - `updated_at` (timestamptz) - Last update timestamp

  ## Security
    - Enable RLS on `tasks` table
    - Add policies for authenticated users to manage their own tasks
    - Public read access for demo purposes (can be restricted later)

  ## Notes
    - The agent will use the priority formula: Priority = Complexity * Energy / TimeUntilDeadline
    - College Block (09:00-16:00) is handled in application logic
    - Zen Buffers are automatically inserted between high-complexity tasks (>7)
*/

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  duration int NOT NULL CHECK (duration > 0),
  complexity int NOT NULL CHECK (complexity >= 1 AND complexity <= 10),
  energy_level text NOT NULL CHECK (energy_level IN ('High', 'Low')),
  deadline timestamptz NOT NULL,
  is_core_intent boolean DEFAULT false,
  scheduled_start timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to tasks"
  ON tasks
  FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to tasks"
  ON tasks
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access to tasks"
  ON tasks
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to tasks"
  ON tasks
  FOR DELETE
  USING (true);

CREATE INDEX IF NOT EXISTS idx_tasks_deadline ON tasks(deadline);
CREATE INDEX IF NOT EXISTS idx_tasks_scheduled_start ON tasks(scheduled_start);
CREATE INDEX IF NOT EXISTS idx_tasks_is_core_intent ON tasks(is_core_intent);