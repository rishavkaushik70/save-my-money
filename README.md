# SaveMyMoney

An AI-powered personal finance SaaS built with **Next.js 16**, **TypeScript**, **Prisma**, **PostgreSQL**, **Better Auth**, **Google Gemini**, and **Razorpay**.

SaveMyMoney helps individuals track income and expenses in INR (₹), log transactions using natural language or voice input (including English, Hindi, and Hinglish), manage savings goals, analyze cash flow trends, and control monthly spending from a responsive dashboard.

**Live Demo:** [https://savemymoneylive.vercel.app](https://savemymoneylive.vercel.app)

---

## Key Features

### 1. AI & Voice-Powered Quick Add
- **Natural-Language Transaction Parsing:** Powered by the Google GenAI SDK (`@google/genai`), users can type plain sentences like `"Bought groceries 500, paid electricity 1200, and earned 3000 from client"` or Hinglish inputs like `"Aaj 200 kamaya aur 300 kharch ho gaye"` and extract multiple structured transactions at once.
- **Voice Input (Web Speech API):** Built-in microphone support (`SpeechRecognition` / `webkitSpeechRecognition`) with selectable languages: **English / Hinglish (India)** (`en-IN`), **Hindi (India)** (`hi-IN`), **English (US)** (`en-US`), and **English (UK)** (`en-GB`).
- **Review-Before-Save Workflow:** AI-parsed drafts are presented in an interactive review card (`QuickAddReview`) and can be edited or confirmed in the transaction dialog before writing to the database.
- **Deterministic Fallback Parser:** Includes a local rule-based fallback parser (`src/lib/quick-add-parser.ts`) when Gemini API access is unavailable or times out.

### 2. Personal Finance Dashboard
- **Financial Overview KPIs:** Real-time summary cards for Total Income, Total Expenses, Net Balance, and Total Savings.
- **Expenses by Category:** Visual breakdown of spending across categories.
- **Recent Transactions & Setup Progress:** Quick view of latest activity alongside an onboarding checklist (first transaction & first goal).
- **Monthly Spending Alerts:** Configurable in-app alert banner (`SpendingAlert`) that warns users when monthly expenses cross their chosen threshold.
- **Contextual Financial Tips:** Dynamic tips tailored to transaction and savings activity.

### 3. Transaction Management
- **Full CRUD Support:** Create, view, edit, and delete income and expense records using React Hook Form + Zod validation.
- **Canonical Category Taxonomy:** Standardized **18 expense categories** (e.g., Food & Dining, Groceries, Transport, Housing & Rent, EMI & Loan Payments, Savings & Investments) and **8 income categories** (e.g., Salary, Freelance, Business Income, Investment Returns) with backward-compatible category normalization.
- **Filtering, Search & Pagination:** Filter transactions by search query, type (`INCOME` / `EXPENSE`), category, and time period with paginated lists.

### 4. Financial Goals
- **Goal Tracking:** Create savings targets with category labels, target amounts, optional deadlines, and descriptions.
- **Add Contributions:** Record deposits toward specific goals and track progress visually.
- **Plan-Aware Limits:** Free users can create 1 active goal, while Pro and Premium subscribers unlock unlimited goals.

### 5. Analytics & Reports
- **Time-Range Filtering:** Analyze finances across *This month*, *Last 3 months*, *Last 6 months*, *This year*, and *All time*.
- **Cash Flow & Category Insights:** Interactive **Recharts** bar charts comparing income vs. expenses, Net Savings and Savings Rate KPIs, category distribution, and savings goal progress.
- **Data Export (Premium):** Server-side, entitlement-gated export of user transaction history in **CSV** and **JSON** formats.

### 6. Subscriptions & Billing (Razorpay)
- **Three Subscription Tiers:**
  - **Free (₹0/month):** Core income/expense tracking, basic KPI reports, and 1 financial goal.
  - **Pro (₹499/month):** Unlimited goals, full cash-flow charts and analytics, AI advisor & alerts, and subscription tracking.
  - **Premium (₹999/month):** Everything in Pro plus CSV/JSON report exports and priority features.
- **Razorpay Integration:** Server-side subscription creation, payment signature verification, cancellation handling, and a signature-verified webhook endpoint (`/api/webhooks/razorpay`) with idempotent `WebhookEvent` deduplication in PostgreSQL.
- **Server-Side Entitlements:** Feature limits (`getUserEntitlements` / `requireEntitlement`) are enforced strictly on the server based on verified database subscription state.

### 7. Authentication, Settings & Workspace Customization
- **Better Auth:** Secure email and password sign-up/sign-in, session management, and protected dashboard routes.
- **Comprehensive Settings:**
  - **Profile:** Manage account details.
  - **Subscription & Billing:** View current plan status, upgrade, or manage cancellation.
  - **Preferences:** INR (`₹`) tracking overview and customizable monthly spending alert limits (`₹5,000` to `₹10,00,00,000`).
  - **Appearance:** Switch between **Light**, **Dark**, and **System** themes.
  - **Security & Danger Zone:** Password/security management and full account deletion.

### 8. Landing Page, Pricing & Responsive UX
- **Public Marketing Pages:** Landing page (`/`) featuring Hero, AI Feature Highlight, Interactive Dashboard Preview, Features, Pricing, Testimonials, and FAQ, plus a dedicated `/pricing` page.
- **Responsive Design & Loading States:** Adaptive sidebar and header navigation, route-level `loading.tsx` skeletons, and toast notifications via Sonner.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & Language** | Next.js `16.2.10` (App Router, Server Actions, API Routes), React `19.2.4`, TypeScript `^5` |
| **Styling & UI** | Tailwind CSS `^4`, shadcn/ui (`base-vega`), `@base-ui/react`, Motion, `tw-animate-css`, Lucide React, React Icons, Sonner, Recharts |
| **Database & ORM** | PostgreSQL (Neon), Prisma `^7.8.0` / `@prisma/client` `^7.10.0`, `@prisma/adapter-pg`, `pg` |
| **Authentication** | Better Auth `^1.6.23` + `@better-auth/prisma-adapter` |
| **AI & Voice** | Google GenAI SDK (`@google/genai` `^2.32.0`), Browser Web Speech API |
| **Payments** | Razorpay Node SDK (`razorpay` `^2.9.8`) + Webhook Signature Verification |
| **Forms & Validation** | React Hook Form `^7.82.0`, `@hookform/resolvers`, Zod `^4.4.3` |
| **Testing & Tooling** | `tsx --test` (Node test runner), ESLint `^9` (`eslint-config-next`), Vercel |

---

## Project Structure

```text
save-my-money/
├── prisma/
│   ├── migrations/              # Prisma PostgreSQL migrations
│   └── schema.prisma            # User, Session, Account, Transaction, Goal, Subscription, WebhookEvent
├── src/
│   ├── actions/                 # Next.js Server Actions (auth, dashboard, goals, reports, subscriptions, transactions)
│   ├── app/
│   │   ├── (auth)/              # Sign-in and sign-up routes
│   │   ├── (dashboard)/         # Protected routes: /dashboard, /transaction, /goals, /reports, /settings
│   │   ├── api/
│   │   │   ├── auth/[...all]/   # Better Auth API handler
│   │   │   ├── quick-add/parse/ # Gemini AI Quick Add parsing endpoint
│   │   │   └── webhooks/razorpay/ # Razorpay webhook handler
│   │   ├── pricing/             # Public pricing & FAQ page
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx             # Landing page
│   ├── components/
│   │   ├── auth/                # Auth forms and layout
│   │   ├── common/              # Shared skeletons
│   │   ├── dashboard/           # QuickAdd, MicButton, SpendingAlert, SummaryCards, Charts, Tips
│   │   ├── goals/               # Goal cards, dialogs, add-money flow, empty states
│   │   ├── landing/             # Hero, AI highlight, DashboardPreview, Pricing, Testimonials, FAQ, Footer
│   │   ├── layout/              # Sidebar and Header navigation
│   │   ├── reports/             # Cash flow charts, category breakdown, export UI
│   │   ├── settings/            # Profile, Billing, Preferences, Appearance, Security, DangerZone
│   │   ├── transactions/        # Transaction summary, filters, pagination, add/edit dialogs
│   │   └── ui/                  # Reusable shadcn/Base UI primitives
│   ├── lib/
│   │   ├── constants/           # Canonical transaction & goal categories
│   │   ├── subscriptions/       # Plan configs & server-side entitlement guards
│   │   ├── validators/          # Zod schemas for auth, goals, and transactions
│   │   ├── auth.ts              # Better Auth server configuration
│   │   ├── auth-client.ts       # Better Auth client helpers
│   │   ├── gemini-quick-add.ts  # Gemini structured output parser & fallback
│   │   ├── quick-add-parser.ts  # Deterministic local transaction parser
│   │   ├── prisma.ts            # Prisma Client + PG adapter singleton
│   │   └── razorpay.ts          # Razorpay client & HMAC signature verification
│   └── types/                   # Shared TypeScript types
├── tests/                       # Automated test suites (.test.mjs)
├── .env.example                 # Environment variable template
├── components.json              # shadcn/ui configuration
├── next.config.ts
└── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+ and **npm**
- A **PostgreSQL** database (e.g., [Neon](https://neon.tech/))
- **Google Gemini API Key** (for AI Quick Add parsing)
- **Razorpay** test/live credentials and plan IDs (for Pro/Premium subscriptions)

### 1. Clone & Install Dependencies

```bash
git clone <your-repository-url>
cd save-my-money
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables in `.env`:

```env
# Database & ORM
DATABASE_URL="postgresql://user:password@host/neondb?sslmode=require&channel_binding=require"

# Better Auth
BETTER_AUTH_SECRET="your_better_auth_secret_here"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Razorpay Subscriptions
RAZORPAY_KEY_ID="rzp_test_..."
RAZORPAY_KEY_SECRET="your_razorpay_key_secret_here"
RAZORPAY_WEBHOOK_SECRET="your_razorpay_webhook_secret_here"
RAZORPAY_PLAN_ID_PRO="plan_..."
RAZORPAY_PLAN_ID_PREMIUM="plan_..."

# Google Gemini Quick Add
GEMINI_API_KEY="your_gemini_api_key_here"
GEMINI_MODEL="gemini-3.5-flash-lite"
GEMINI_TIMEOUT_MS=25000
```

> **Security Note:** Never prefix `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `GEMINI_API_KEY`, or `BETTER_AUTH_SECRET` with `NEXT_PUBLIC_`.

### 3. Set Up the Database

Generate the Prisma client and apply migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Runs `prisma generate` and builds the production app |
| `npm run start` | Starts the production Next.js server |
| `npm run lint` | Runs ESLint across the codebase |
| `npm test` | Runs all automated `.test.mjs` test suites using `tsx --test` |

### Test Coverage (`tests/`)
- `subscriptions.test.mjs` — Subscription tier configs, active/cancelled period logic, and entitlements
- `transactions.test.mjs` — Transaction validation and operations
- `quick-add-parser.test.mjs` — Deterministic natural-language parser tests
- `quick-add-flow.test.mjs` — Quick Add review and submission flow
- `gemini-quick-add.test.mjs` — Gemini Quick Add extraction and fallback behavior
- `category-system.test.mjs` — Canonical category taxonomy and normalization
- `voice-input.test.mjs` — Web Speech API language/hook behavior
- `responsive-ui.test.mjs` — Responsive UI layout checks

---

## API & Webhook Endpoints

- `ALL /api/auth/[...all]` — Better Auth authentication & session endpoints
- `POST /api/quick-add/parse` — Authenticated endpoint that parses natural-language expense/income text via Google Gemini into structured transaction drafts
- `POST /api/webhooks/razorpay` — Verified Razorpay webhook listener that synchronizes subscription lifecycle states (`ACTIVE`, `AUTHENTICATED`, `PAST_DUE`, `PAUSED`, `HALTED`, `CANCELLED`, `EXPIRED`)
