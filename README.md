# IntentOS — Agent-Native Marketplace

An agent-native marketplace for FIFA World Cup 2026 Vancouver accommodation. Users describe their stay in natural language — through the web UI or chat (Telegram, WhatsApp) — and an AI agent parses intent, matches listings with multi-dimensional scoring, and delivers personalized results with confidence signals and match-day plans.

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) v1.1+
- Node.js 20+ (for Next.js compatibility)

### Setup

```bash
git clone https://github.com/qianghan/bun.git
cd bun/intentos
bun install
```

### Configure environment

```bash
cp .env.local.example .env.local   # or create manually
```

Add to `.env.local`:

```bash
# AI Provider — options: mock | gemini | kimi | claude
AGENT_PROVIDER=mock                # mock requires no API key

# Gemini (default when not mock)
# GEMINI_API_KEY=your-key
# GEMINI_MODEL=gemini-2.0-flash

# Claude (Anthropic)
# ANTHROPIC_API_KEY=your-key
# CLAUDE_MODEL=claude-sonnet-4-5-20250929

# Kimi (Moonshot)
# KIMI_API_KEY=your-key
# KIMI_MODEL=moonshot-v1-8k
```

### Run

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) (375px mobile viewport recommended).

---

## Architecture

```
intentos/
├── kernel/                        # Domain-agnostic core (zero accommodation references)
│   ├── schema/                    # Primitives: Entity, MatchResult, Coordinate, MatchScore
│   │   ├── types.ts               # EntityId, Coordinate, PriceAmount, ConfidenceLevel
│   │   ├── entity.ts              # Entity, MatchResult, EntityConfidence, ConfidenceSignal
│   │   ├── intent.ts              # Base intent types
│   │   └── state.ts               # Application state types
│   ├── agent/                     # LLM agent abstraction
│   │   ├── provider.ts            # LLMProvider interface + response parser
│   │   ├── client.ts              # AgentClient factory (mock / real LLM)
│   │   ├── config.ts              # Env-based provider config
│   │   └── providers/             # Gemini, Claude, Kimi implementations
│   ├── channels/                  # Chat channel abstraction (Telegram, WhatsApp)
│   │   ├── types.ts               # ChannelUser, IncomingMessage, OutgoingMessage
│   │   ├── provider.ts            # ChannelProvider interface
│   │   ├── config.ts              # Channel env var config
│   │   ├── session.ts             # In-memory session store (Map + LRU + TTL)
│   │   ├── classifier.ts          # Message → UserAction routing
│   │   ├── orchestrator.ts        # ActionHandler interface + message orchestrator
│   │   └── providers/             # Telegram Bot API, WhatsApp Cloud API
│   └── runtime/                   # Cache, Engine, Pipeline
│       └── cache.ts               # SemanticCache with LRU eviction
│
├── domains/accommodation/         # World Cup Vancouver domain
│   ├── schema.ts                  # GuestIntent, AccommodationAttributes, WorldCupMatch
│   ├── types.ts                   # AccommodationListing (extends Entity)
│   ├── seed/                      # Seed data
│   │   └── data.ts                # 25 listings, 7 matches, 7 neighborhoods, 25 stations
│   ├── skills/                    # Domain skills (reusable, directly importable)
│   │   ├── parse-intent.ts        # NL → GuestIntent (regex-based mock / LLM)
│   │   ├── match-listings.ts      # Intent × Listings → ranked MatchResult[]
│   │   ├── generate-plan.ts       # Listing × Match → MatchDayPlan timeline
│   │   └── analyze-property.ts    # Property analysis skill
│   ├── channels/                  # Chat channel handlers
│   │   ├── handler.ts             # AccommodationActionHandler (calls skills directly)
│   │   └── formatter.ts           # Channel-agnostic message builders
│   └── prompts/                   # LLM system prompts
│       └── parse-intent.ts        # Intent parsing prompt with match/neighborhood context
│
├── app/                           # Next.js App Router
│   ├── page.tsx                   # Landing page
│   ├── results/                   # Search results page
│   ├── listing/[id]/              # Listing detail page
│   ├── shortlist/                 # Saved listings
│   ├── host/                      # Host listing creation flow
│   ├── chat/                      # Web chat interface
│   └── api/                       # API routes
│       ├── intent/                # POST: parse natural language → GuestIntent
│       ├── listings/              # POST: match intent → ranked listings
│       ├── refine/                # POST: refine intent + re-rank
│       ├── generate/              # POST: AI-generate listing title/description
│       └── channels/              # Chat channel webhooks
│           ├── telegram/webhook/  # Telegram Bot API webhook
│           ├── whatsapp/webhook/  # WhatsApp Cloud API webhook (GET + POST)
│           └── setup/             # Webhook registration utility
│
├── components/                    # React UI components (30+)
└── lib/                           # Shared utilities
    ├── geo.ts                     # Haversine distance, point-in-polygon, BC Place coords
    ├── transit.ts                 # Transit time estimation, station lookup
    └── currency.ts                # CAD formatting (Intl.NumberFormat)
```

### How it works

```
User input (web / Telegram / WhatsApp)
      │
      ▼
┌─────────────────┐
│  Parse Intent    │  NL → GuestIntent (guestCount, dates, budget, matches, ...)
│  (skill)         │  Mock: regex-based  |  Real: LLM with system prompt
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Match Listings  │  7-dimension weighted scoring (date, budget, location,
│  (skill)         │  transit, guest fit, amenities, match-day value)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Present Results │  Web: React UI  |  Chat: OutgoingMessage → platform API
│  (UI / channel)  │  Confidence signals, pagination, shortlisting
└────────┬────────┘
         │
         ▼ (optional)
┌─────────────────┐
│  Match-Day Plan  │  Timeline: departure → transit → arrival → match → dining → return
│  (skill)         │  Calculated from listing location + match time + transit data
└─────────────────┘
```

### Key design principles

- **Kernel is domain-agnostic** — `kernel/` has zero accommodation references. It provides `Entity`, `MatchResult`, `ChannelProvider`, `AgentClient` — reusable for any marketplace domain.
- **Skills are pure functions** — `parseIntent`, `matchListings`, `generateMatchDayPlan` are directly importable. No HTTP self-calls. The chat handler and API routes call the same functions.
- **Channel abstraction mirrors agent abstraction** — `kernel/channels/provider.ts` follows the same interface pattern as `kernel/agent/provider.ts`. Add a new platform by implementing `ChannelProvider`.
- **OutgoingMessage is platform-agnostic** — Formatters produce buttons/text/images without knowing if it's Telegram or WhatsApp. The provider translates (e.g., WhatsApp's 3-button limit → list fallback).

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Runtime | Bun |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Fonts | Fraunces (headings) + DM Sans (body) |
| Maps | Leaflet + react-leaflet |
| Animations | Framer Motion |
| Icons | Lucide React |
| AI Agent | Multi-provider (Gemini, Kimi, Claude, Mock) |
| Chat | Telegram Bot API, WhatsApp Cloud API |

---

## API Endpoints

| Method | Path | Input | Output |
|--------|------|-------|--------|
| POST | `/api/intent` | `{ rawInput: string }` | Parsed GuestIntent + confidence |
| POST | `/api/listings` | `{ intent: GuestIntent, limit?: number }` | Ranked MatchResult[] |
| POST | `/api/refine` | `{ currentIntent: GuestIntent, refinement: string }` | Updated intent + re-ranked results |
| POST | `/api/generate` | `{ neighborhood, propertyType, bedrooms, ... }` | Generated listing title + description |
| POST | `/api/channels/telegram/webhook` | Telegram update JSON | `{ ok: true }` |
| GET | `/api/channels/whatsapp/webhook` | `hub.mode`, `hub.verify_token`, `hub.challenge` | Challenge string |
| POST | `/api/channels/whatsapp/webhook` | WhatsApp webhook JSON | `{ ok: true }` |
| POST | `/api/channels/setup` | (none) | Webhook registration results |

---

## Matching Engine

7 dimensions, weighted scoring (0-100 scale):

| Dimension | Weight | Logic |
|-----------|--------|-------|
| Date Availability | 20% | Listing available for requested dates |
| Budget Fit | 20% | Price within min/max range (graceful over-budget penalties) |
| Location Score | 15% | Neighborhood match or haversine proximity to BC Place |
| Transit Score | 15% | Walk/transit time to stadium |
| Guest Fit | 10% | Capacity matches guest count |
| Amenity Match | 10% | Requested amenities present in listing |
| Match-Day Value | 10% | Lower surcharge = better value |

Results are filtered (>20% overall) and sorted descending. Each result includes confidence signals (green/yellow/red) explaining the score.

---

## Seed Data

- **7 FIFA World Cup matches** at BC Place (Jun 13 – Jul 7, 2026)
- **7 Vancouver neighborhoods** with GeoJSON polygons
- **25 SkyTrain stations** across Expo, Canada, and Millennium lines
- **25 accommodation listings** across all neighborhoods and property types

---

## AI Provider Configuration

```bash
# Options: mock | gemini | kimi | claude
AGENT_PROVIDER=mock
```

| Provider | Env Vars | Default Model |
|----------|----------|---------------|
| **Mock** (default) | (none) | Local keyword parsing — no API calls |
| **Gemini** | `GEMINI_API_KEY`, `GEMINI_MODEL` | `gemini-2.0-flash` |
| **Claude** | `ANTHROPIC_API_KEY`, `CLAUDE_MODEL` | `claude-sonnet-4-5-20250929` |
| **Kimi** | `KIMI_API_KEY`, `KIMI_MODEL` | `moonshot-v1-8k` |

All providers return the same `AgentResponse<T>` shape. The rest of the app is provider-agnostic.

---

## Chat Channels (Telegram & WhatsApp)

Users can interact with the full marketplace through messaging platforms: search, refine, view details, shortlist, and get match-day plans via natural language + interactive buttons.

### Telegram Setup

1. Create a bot via [@BotFather](https://t.me/BotFather) on Telegram
2. Add to `.env.local`:
   ```bash
   TELEGRAM_BOT_TOKEN=your-bot-token
   TELEGRAM_WEBHOOK_SECRET=any-secret-string
   CHANNEL_BASE_URL=https://your-public-url.ngrok.io
   ```
3. Start the server: `bun run dev`
4. Expose locally via ngrok: `ngrok http 3000`
5. Register the webhook:
   ```bash
   curl -X POST http://localhost:3000/api/channels/setup
   ```
6. Open Telegram and message your bot: `4 Aussies for the group stage`

### WhatsApp Setup

1. Create a [Meta Business Account](https://business.facebook.com) and WhatsApp Business app
2. Get your Phone Number ID and access token from the Meta Developer Console
3. Add to `.env.local`:
   ```bash
   WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
   WHATSAPP_ACCESS_TOKEN=your-access-token
   WHATSAPP_VERIFY_TOKEN=any-verify-string
   CHANNEL_BASE_URL=https://your-public-url.ngrok.io
   ```
4. In Meta Developer Console > WhatsApp > Configuration:
   - Callback URL: `{CHANNEL_BASE_URL}/api/channels/whatsapp/webhook`
   - Verify Token: your `WHATSAPP_VERIFY_TOKEN`
   - Subscribe to `messages`
5. Send a message from WhatsApp to your business number

### Chat Commands

| Command | Action |
|---------|--------|
| `/start` | Welcome message with usage guide |
| `/search <query>` | Search accommodation |
| `/shortlist` | View saved listings |
| `/reset` | Clear session and start over |
| `/help` | Show command reference |
| Free text (idle) | New search |
| Free text (results) | Refine current search |

### Environment Variables

| Variable | Description |
|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | Bot token from @BotFather |
| `TELEGRAM_WEBHOOK_SECRET` | Secret for webhook header verification |
| `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp Business phone number ID |
| `WHATSAPP_ACCESS_TOKEN` | Meta Cloud API access token |
| `WHATSAPP_VERIFY_TOKEN` | Webhook challenge verification token |
| `CHANNEL_BASE_URL` | Public URL for webhook endpoints (ngrok in dev) |

---

## Testing

### Web UI

1. Open `http://localhost:3000`
2. Type a query: `4 Aussies for the group stage`
3. Browse results (sorted by match %), tap a listing for details
4. View the match-day plan timeline, shortlist favorites
5. Refine via chat: `cheaper please` or tap refinement chips

### Telegram / WhatsApp

1. Configure the channel (see setup above)
2. Send `4 Aussies for the group stage`
3. Get: intent summary + paginated results with View/Shortlist buttons
4. Tap "View" → listing detail with Plan/Shortlist/Back buttons
5. Type `cheaper please` → refined results
6. Tap "Shortlist" → saved, tap "View Shortlist" → see saved listings

### Build

```bash
bun run build    # TypeScript check + production build
bun run lint     # ESLint
```
