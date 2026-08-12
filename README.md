<p align="center">
  <img src="apps/web/public/logo.svg" alt="TeamWeave Memory Logo" width="120" />
</p>

<div align="center">

# TeamWeave Memory

AI-powered team knowledge base with semantic search, knowledge graphs, and automated sync from Slack, Email, and Drive.

**[GitHub](https://github.com/MOHAMED-EL-HADDIOUI/TeamWeave-Memory) · [Author](https://www.linkedin.com/in/mohamed-el-haddioui-ba8ba8170/)**

</div>

## Features

- 🔐 **Secure Multi-Team Auth** - Supabase Auth with role-based access control (Owner, Admin, Member, Viewer)
- 🔄 **Auto-Sync Integrations** - Slack, Gmail, Outlook, Google Drive, Notion, GitHub, Linear, Jira, Confluence
- 🔍 **Vector Semantic Search** - pgvector-powered similarity search with hybrid keyword+vector ranking
- 🕸️ **Knowledge Graph** - Auto-generated entity relationships with interactive visualization
- 🤖 **AI Summaries** - LangChain + OpenAI for automatic content summarization and entity extraction
- ⏰ **Smart Reminders** - AI-extracted follow-ups, deadlines, and meeting reminders
- 📊 **Admin Dashboard** - Team management, billing, usage analytics, audit logs
- 💳 **Pricing Tiers** - Free, Pro ($12/user/mo), Enterprise with Stripe billing
- 🔒 **Privacy-First** - End-to-end encryption, audit logs, data export, GDPR compliance
- 🖥️ **Cross-Platform** - Next.js web app + Electron desktop app with auto-updater

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS, Radix UI
- **Backend**: Fastify API, Supabase (Auth + Realtime + Storage)
- **Database**: PostgreSQL 16 + pgvector (vector similarity search)
- **AI**: LangChain, OpenAI (GPT-4o-mini, text-embedding-3-small)
- **Desktop**: Electron 30 with Vite + React
- **Sync Workers**: Node.js with Bull/Redis queue
- **Billing**: Stripe
- **Deployment**: Docker, GitHub Actions CI/CD

## Project Structure

```
teamweave-memory/
├── apps/
│   ├── web/           # Next.js web application
│   ├── desktop/       # Electron desktop application
│   └── api/           # Fastify REST API
├── packages/
│   ├── core/          # Shared utilities & types
│   ├── ui/            # Shared React components
│   ├── db/            # Prisma schema & database client
│   ├── auth/          # Authentication utilities
│   ├── ai/            # LangChain AI services
│   ├── sync/          # Integration sync workers
│   └── billing/       # Stripe billing utilities
├── deployment/        # Docker, K8s, init scripts
├── docs/              # Documentation
└── .github/workflows/ # CI/CD pipelines
```

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 16 with pgvector extension
- Redis 7+
- Supabase account
- OpenAI API key

### Development Setup

1. **Clone and install**
```bash
git clone https://github.com/MOHAMED-EL-HADDIOUI/TeamWeave-Memory.git
cd teamweave-memory
npm install
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your credentials
```

3. **Set up database**
```bash
# Start PostgreSQL with pgvector
docker run -d \
  -e POSTGRES_USER=teamweave \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=teamweave \
  -p 5432:5432 \
  pgvector/pgvector:pg16

# Run migrations
npm run db:migrate

# Or push schema directly (dev)
npm run db:push
```

4. **Start development servers**
```bash
# Terminal 1: Web app
npm run dev:web

# Terminal 2: API server
npm run dev:api

# Terminal 3: Desktop app
npm run dev:desktop

# Terminal 4: Sync worker (optional)
npm run dev --workspace=packages/sync
```

5. **Open http://localhost:3000**

### Docker Development

```bash
cd deployment
cp ../.env.example .env
# Edit .env
docker-compose up -d
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `SUPABASE_URL` | Supabase project URL | Yes |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |
| `NEXTAUTH_SECRET` | NextAuth secret (32+ chars) | Yes |
| `OPENAI_API_KEY` | OpenAI API key | Yes |
| `ENCRYPTION_KEY` | 32-byte hex encryption key | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | For billing |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | For billing |

## Database Schema

Key models:
- **Team** - Multi-tenant workspace with settings & encryption keys
- **User** - Auth users with roles and preferences
- **TeamMember** - Team membership with roles (Owner/Admin/Member/Viewer)
- **Memory** - Core content with embeddings, metadata, tags
- **Integration** - Connected services (Slack, Gmail, Drive, etc.)
- **SyncJob** - Async sync job tracking
- **Reminder** - User reminders with due dates
- **KnowledgeGraph/Node/Edge** - Entity relationship graph
- **AuditLog** - Comprehensive audit trail
- **BillingEvent** - Stripe webhook events

## API Endpoints

```
GET    /api/v1/memories          # List memories with filters
POST   /api/v1/memories          # Create memory
GET    /api/v1/memories/:id      # Get memory
PATCH  /api/v1/memories/:id      # Update memory
DELETE /api/v1/memories/:id      # Soft delete memory
POST   /api/v1/search            # Semantic/hybrid search
GET    /api/v1/integrations      # List integrations
POST   /api/v1/integrations      # Create integration
POST   /api/v1/integrations/:id/sync  # Trigger sync
GET    /api/v1/reminders         # List reminders
POST   /api/v1/reminders         # Create reminder
PATCH  /api/v1/reminders/:id     # Update reminder
GET    /api/v1/team              # Get team with members
GET    /api/v1/graph             # Get knowledge graph
POST   /api/v1/graph/nodes       # Create graph node
POST   /api/v1/graph/edges       # Create graph edge
```

## Deployment

### Docker Production

```bash
# Build images
docker build -t teamweave/web -f apps/web/Dockerfile .
docker build -t teamweave/api -f deployment/Dockerfile.api .
docker build -t teamweave/worker -f deployment/Dockerfile.worker .

# Run with docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

### Vercel (Web) + Railway/Render (API)

1. Connect GitHub repo to Vercel
2. Add environment variables
3. Deploy API to Railway/Render
4. Update `NEXT_PUBLIC_API_URL` in Vercel

### Kubernetes

```bash
kubectl apply -f deployment/k8s/
```

## Sync Integrations

Each integration runs as a separate worker:

- **Slack** - Conversations API, real-time events via Socket Mode
- **Gmail** - Gmail API with push notifications
- **Outlook** - Microsoft Graph API
- **Google Drive** - Drive API with change notifications
- **Notion** - Notion API with webhook support
- **GitHub** - GitHub API with webhooks
- **Linear/Jira/Confluence** - REST APIs with polling

## Security

- **Encryption**: AES-256-GCM for sensitive content
- **Auth**: Supabase Auth with JWT, Row Level Security
- **API**: Rate limiting, Helmet, CORS, input validation
- **Audit**: Comprehensive logging of all actions
- **Data**: GDPR export/delete, 90-day to unlimited retention

## License

MIT License - see LICENSE file for details.

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## Support

- Issues: https://github.com/MOHAMED-EL-HADDIOUI/TeamWeave-Memory/issues
- GitHub: https://github.com/MOHAMED-EL-HADDIOUI/TeamWeave-Memory
- LinkedIn: https://www.linkedin.com/in/mohamed-el-haddioui-ba8ba8170/