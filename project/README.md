# Sutra Scheduler - Agentic Time Orchestrator

An intelligent task scheduling application that uses agentic logic to optimize your daily workflow around your college schedule.

## Features

### The 'Sutra' Constraints (Agentic Logic)

1. **The Student Wall**: Hard-coded 'College Block' from 09:00 to 16:00
   - Displayed as a 'Growth Phase' in the UI
   - Non-negotiable - no tasks are scheduled during this time

2. **Priority Engine (Agent 1)**
   - Uses the formula: `Priority = Complexity × Energy / TimeUntilDeadline`
   - Automatically ranks and schedules tasks based on urgency and importance

3. **The Golden Window**
   - Deep Work window from 16:00 - 19:00 (immediately after college)
   - High-energy tasks are prioritized for this optimal productivity period

4. **Guardian Agent (Agent 2)**
   - Automatically inserts 15-minute 'Zen Buffer' periods
   - Triggered when two consecutive tasks have Complexity > 7
   - Helps prevent burnout and maintains focus

## UI Design

- **Dark Mode Glassmorphism**: High-end aesthetic with backdrop-blur effects
- **The Life Thread**: Vertical timeline showing your optimized schedule
- **The Intent Bar**: Prominent search-style input with agent thinking state
- **Ghibli-esque Icons**: Soft, rounded backgrounds for a minimalist vibe

## Tech Stack

- Next.js 13 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (Database)
- Lucide React (Icons)
- Radix UI (Components)

## Database Schema

The `tasks` table includes:
- `id` - Unique identifier
- `title` - Task name
- `duration` - Duration in minutes
- `complexity` - Rating from 1-10
- `energy_level` - 'High' or 'Low'
- `deadline` - Task deadline
- `is_core_intent` - Priority flag
- `scheduled_start` - Computed start time

## Getting Started

1. Ensure your Supabase credentials are set in `.env`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Add a Task**: Click the Intent Bar at the top
2. **Fill in Details**:
   - Title
   - Duration (15-240 minutes)
   - Complexity (1-10)
   - Energy Level (High/Low)
   - Deadline
   - Core Intent flag (optional)

3. **View Optimized Flow**: The Timeline tab shows your scheduled tasks
4. **Manage Tasks**: The Backlog tab shows all your tasks

## How It Works

1. When you add tasks, the Priority Engine calculates their priority score
2. Tasks are sorted by priority and scheduled optimally
3. High-energy tasks are placed in the Golden Window (4-7 PM)
4. The College Block (9 AM - 4 PM) is preserved as non-schedulable time
5. Zen Buffers are automatically inserted between complex tasks
6. The timeline updates in real-time as you add or remove tasks

## Mobile Responsive

Fully optimized for mobile devices, perfect for students on the go.
