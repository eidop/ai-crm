# AI CRM

An AI-powered Customer Relationship Management system built with Next.js, featuring contact management, deal pipeline tracking, activity logging, task management, and Claude AI-powered features.

## Features

### Core CRM
- **Contacts** - Full CRUD with search, filtering by status/source, pagination, and lead score tracking
- **Companies** - Company profiles with linked contacts and deals, quick stats
- **Deal Pipeline** - Kanban board with drag-and-drop stage management (Lead > Qualified > Proposal > Negotiation > Closed Won/Lost)
- **Activities** - Log calls, emails, meetings, and notes with timeline views
- **Tasks** - Task management with priority levels, due dates, and status tracking

### AI Features (Claude API)
- **Lead Scoring** - AI analyzes contact profiles, activity history, and deal involvement to score leads 0-100
- **Email Drafting** - Generate professional emails with customizable tone
- **Contact Summarization** - AI summarizes all interactions with key takeaways and suggested actions
- **Deal Predictions** - Win probability forecasting with reasoning and risk factors
- **Smart Search** - Cmd+K dialog with natural language search across all entities

### Dashboard
- Stats cards (total contacts, active deals, pipeline value, won revenue, tasks due today)
- Visual pipeline summary with stage breakdown
- Recent activity feed
- AI insights (top opportunities, at-risk deals, hot leads)

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Database**: SQLite via Prisma ORM
- **Auth**: NextAuth.js (credentials provider, JWT sessions)
- **AI**: Claude API (@anthropic-ai/sdk)
- **UI**: Tailwind CSS + shadcn/ui
- **Drag & Drop**: @hello-pangea/dnd
- **Validation**: Zod

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
# Edit .env and add your ANTHROPIC_API_KEY for AI features

# Run database migrations and seed demo data
npx prisma migrate dev --name init
npm run db:seed

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with:
- **Email**: `admin@crm.com`
- **Password**: `password123`

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite connection string (default: `file:./dev.db`) |
| `NEXTAUTH_SECRET` | Secret for JWT signing |
| `NEXTAUTH_URL` | App URL (default: `http://localhost:3000`) |
| `ANTHROPIC_API_KEY` | Your Anthropic API key for AI features |

## Demo Data

The seed script creates 3 users, 10 companies, 30 contacts, 15 deals, 40 activities, and 20 tasks.

## License

MIT
