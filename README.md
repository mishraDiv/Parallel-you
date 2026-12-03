# ✦ Parallel You

**Explore the lives you could have lived.**

Parallel You is an AI-powered life simulation platform that lets you explore alternate versions of your life based on different decisions. Ask "what if" questions and get rich, emotionally authentic alternate life scenarios powered by Google Gemini.

---

## ✦ Features

| Feature | Description |
|---|---|
| 🤖 **AI Life Simulator** | Generate 2–4 distinct alternate timelines from any "what if" question |
| 🌐 **Multiverse Map** | Interactive branching timeline visualization |
| 💬 **Alternate Self Chat** | Conversation with an AI portrayal of your alternate self |
| 📔 **Future Diary** | AI-generated diary entries from an alternate life on any simulated date |
| 📊 **Life Comparison** | Side-by-side timeline comparison with financial charts |
| 🧭 **Decision Simulator** | Compare current vs. alternative path for any decision |
| 🔐 **Authentication** | Email/password auth with NextAuth.js |
| 🎯 **Personalization** | Profile-based simulation personalization |

---

## ✦ Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL + Prisma ORM
- **AI:** Google Gemini API (`gemini-2.5-flash` with structured JSON output)
- **Auth:** NextAuth.js with Credentials provider
- **Charts:** Recharts
- **UI:** Radix UI + Custom components

---

## ✦ Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd parallel-you
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in your values. At minimum:

```env
NEXTAUTH_SECRET=your-random-secret
GEMINI_API_KEY=your-gemini-api-key # Leave empty to use Demo Mode
DATABASE_URL=postgresql://...  # Leave empty to use in-memory mode
```

### 3. Set up the database (optional)

If you have PostgreSQL running:

```bash
npx prisma generate
npx prisma db push
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## ✦ Demo Mode

You can explore the full application **without a Gemini API key or database**.

Set in `.env.local`:
```env
NEXT_PUBLIC_DEMO_MODE=true
```

Demo mode:
- Uses pre-generated sample scenarios (clearly labeled)
- Authentication works with `demo@parallelyou.app` / `demo123`
- Database operations fail gracefully (no data persisted)
- All UI features remain fully functional

---

## ✦ Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | No* | PostgreSQL connection string |
| `NEXTAUTH_URL` | Yes | App URL (e.g., http://localhost:3000) |
| `NEXTAUTH_SECRET` | Yes | Random secret for JWT signing |
| `GEMINI_API_KEY` | No* | Google Gemini API key |
| `GEMINI_MODEL` | No | Model to use (default: gemini-2.5-flash) |
| `NEXT_PUBLIC_DEMO_MODE` | No | Set to "true" for demo mode |

*Required for full functionality; app works in demo mode without these.

---

## ✦ Database Setup

```bash
# Start PostgreSQL (or use a cloud provider)
# Create database
createdb parallel_you

# Run migrations
npx prisma db push

# (Optional) Seed demo data
# npm run db:seed
```

---

## ✦ Project Structure

```
parallel-you/
├── app/
│   ├── (dashboard)/          # Protected routes
│   │   ├── dashboard/        # Main dashboard
│   │   ├── simulate/         # Simulation creator
│   │   ├── simulation/[id]/  # Simulation results
│   │   ├── timeline/[id]/    # Timeline detail
│   │   ├── chat/             # Alternate self chat
│   │   ├── multiverse/       # Interactive map
│   │   ├── diary/            # Future diary
│   │   ├── compare/          # Life comparison
│   │   ├── profile/          # User profile
│   │   ├── settings/         # App settings
│   │   └── onboarding/       # First-time setup
│   ├── api/                  # Backend API routes
│   ├── auth/                 # Auth pages
│   └── page.tsx              # Landing page
├── components/
│   ├── ui/                   # Reusable UI components
│   └── layout/               # Layout components
├── lib/
│   ├── ai/                   # AI service layer
│   ├── demo-data.ts          # Pre-generated demo scenarios
│   ├── auth.ts               # NextAuth configuration
│   ├── prisma.ts             # Database client
│   └── utils.ts              # Utilities
├── prisma/
│   └── schema.prisma         # Database schema
├── types/                    # TypeScript types
└── public/                   # Static assets
```

---

## ✦ AI Architecture

The AI service layer (`lib/ai/`) is designed for replaceability:

- `client.ts` — Gemini client using Google's OpenAI-compatible API endpoint
- `prompts.ts` — All system prompts and prompt builders
- `service.ts` — Public API: `generateAlternateLives()`, `generateAlternateSelfResponse()`, `generateFutureDiary()`, `simulateDecision()`, `compareTimelines()`

To swap AI providers, update `client.ts` and adjust the JSON output handling in `service.ts`.

---

## ✦ Important Disclaimers

- All generated scenarios are **AI-created fiction** — not predictions
- Financial figures in scenarios include explicit hypothetical disclaimers
- Alternate self conversations are clearly labeled as AI simulations
- The app never claims to know what would "really" have happened

---

## ✦ License

MIT — See LICENSE for details.
