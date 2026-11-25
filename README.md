# SaveMyMoney — AI-Powered Personal Finance Platform

An AI-powered personal finance SaaS built with **Next.js 16, React 19, TypeScript, PostgreSQL, Prisma, Better Auth, Google Gemini, and Razorpay**.

SaveMyMoney helps individuals manage their finances by tracking income and expenses, recording transactions through natural-language or voice input, managing savings goals, and analyzing cash flow through an interactive dashboard.

It supports English, Hindi, and Hinglish transaction input, with an AI-assisted workflow that lets users review and confirm extracted transactions before saving them.

**Live Demo:** https://savemymoneylive.vercel.app

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Subscription Plans](#subscription-plans)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Available Scripts](#available-scripts)
- [Testing](#testing)
- [API Endpoints](#api-endpoints)
- [Security Considerations](#security-considerations)
- [Known Limitations](#known-limitations)

---

## Key Features

### 1. AI-Powered Quick Add

- **Natural-Language Parsing:** Uses the Google GenAI SDK to extract structured financial transactions from everyday sentences.
- **Multilingual Input:** Supports English, Hindi, and Hinglish transaction descriptions.
- **Multiple Transactions:** Extracts multiple income and expense entries from a single input.
- **Voice Input:** Uses the browser Web Speech API with selectable language options:
  - English (India) — `en-IN`
  - Hindi (India) — `hi-IN`
  - English (US) — `en-US`
  - English (UK) — `en-GB`
- **Review Before Saving:** Extracted transactions appear in an editable review interface. Users can correct details and explicitly confirm before saving.
- **Fallback Parser:** Includes a deterministic, rule-based local parser when Gemini is unavailable or times out.

### 2. Personal Finance Dashboard

- Financial overview with Total Income, Total Expenses, Net Balance, and Total Savings.
- Visual expense breakdown by category.
- Recent transaction activity.
- Onboarding checklist for initial transactions and savings goals.
- Configurable monthly spending alerts.
- Contextual financial tips based on transaction and savings activity.

### 3. Transaction Management

- Create, view, edit, and delete income and expense transactions.
- Form validation using React Hook Form and Zod.
- Standardized transaction categories:
  - 18 expense categories.
  - 8 income categories.
- Search and filter transactions by:
  - Search query.
  - Transaction type.
  - Category.
  - Time period.
- Paginated transaction lists.
- Backward-compatible category normalization.

### 4. Financial Goals

- Create savings goals with target amounts, categories, descriptions, and optional deadlines.
- Add contributions to individual goals.
- Track savings progress visually.
- Subscription-based goal limits.

### 5. Analytics and Reports

- Analyze financial activity across:
  - This Month
  - Last 3 Months
  - Last 6 Months
  - This Year
  - All Time
- Interactive income-versus-expense charts.
- Net Savings and Savings Rate indicators.
- Expense category distribution.
- Savings goal progress visualization.
- CSV and JSON transaction exports for eligible Premium subscribers.

### 6. Subscription and Billing

SaveMyMoney includes three subscription tiers with server-side feature entitlement checks.

- Razorpay subscription creation through server-side integration.
- Payment signature verification.
- Subscription cancellation handling.
- Webhook signature verification.
- Webhook event deduplication using PostgreSQL.
- Server-side subscription entitlement checks through `getUserEntitlements` and `requireEntitlement`.

**Payment integration note:** Razorpay is currently configured and demonstrated in Test Mode. The integration supports testing subscription checkout, payment verification, cancellation handling, and webhook processing. Live payment processing is not claimed.

### 7. Authentication and Account Settings

- Email and password authentication using Better Auth.
- Session-based authentication.
- Protected dashboard routes.
- Profile management.
- Subscription and billing settings.
- Customizable monthly spending alert limits.
- Light, Dark, and System themes.
- Password and security settings.
- Account deletion functionality.

### 8. Responsive User Interface

- Responsive layouts for desktop, tablet, and mobile.
- Adaptive sidebar and header navigation.
- Reusable UI components.
- Route-level loading skeletons.
- Toast notifications using Sonner.
- Public landing page and dedicated pricing page.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Framework | Next.js 16.2.10, React 19.2.4 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui, Base UI |
| Animation | Motion |
| Icons | Lucide React, React Icons |
| Database | PostgreSQL (Neon) |
| ORM | Prisma 7 |
| Authentication | Better Auth |
| AI Integration | Google Gemini API (`@google/genai`) |
| Voice Input | Web Speech API |
| Payments | Razorpay Node SDK |
| Forms | React Hook Form |
| Validation | Zod 4 |
| Charts | Recharts |
| Notifications | Sonner |
| Testing | Node.js Test Runner, `tsx` |
| Code Quality | ESLint 9 |
| Deployment | Vercel |

---

## Subscription Plans

| Feature | Free | Pro | Premium |
|---|---|---|---|
| Income & Expense Tracking | Yes | Yes | Yes |
| Basic Dashboard | Yes | Yes | Yes |
| Financial Goals | 1 active goal | Unlimited | Unlimited |
| Cash Flow Analytics | Basic | Full | Full |
| AI Quick Add | Available | Available | Available |
| Spending Alerts | Available | Available | Available |
| CSV / JSON Export | No | No | Yes |
| Price | ₹0/month | ₹499/month | ₹999/month |

*Subscription features are enforced through server-side entitlement checks. Razorpay checkout and webhook integration are currently tested using test credentials.*

---

## Project Structure

```text
save-my-money/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── src/
│   ├── actions/
│   │   ├── auth
│   │   ├── dashboard
│   │   ├── goals
│   │   ├── reports
│   │   ├── subscriptions
│   │   └── transactions
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── api/
│   │   │   ├── auth/[...all]/
│   │   │   ├── quick-add/parse/
│   │   │   └── webhooks/razorpay/
│   │   ├── pricing/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── auth/
│   │   ├── common/
│   │   ├── dashboard/
│   │   ├── goals/
│   │   ├── landing/
│   │   ├── layout/
│   │   ├── reports/
│   │   ├── settings/
│   │   ├── transactions/
│   │   └── ui/
│   │
│   ├── lib/
│   │   ├── constants/
│   │   ├── subscriptions/
│   │   ├── validators/
│   │   ├── auth.ts
│   │   ├── auth-client.ts
│   │   ├── gemini-quick-add.ts
│   │   ├── quick-add-parser.ts
│   │   ├── prisma.ts
│   │   └── razorpay.ts
│   │
│   └── types/
│
├── tests/
├── .env.example
├── components.json
├── next.config.ts
└── package.json
```

---

## Getting Started

### Prerequisites

Before running the project, make sure you have:

- Node.js 20.9 or later.
- npm.
- A PostgreSQL database (Neon recommended).
- A Google Gemini API key.
- Razorpay test credentials and subscription plan IDs.

### 1. Clone the Repository

```bash
git clone https://github.com/rishavkaushik70/save-my-money.git

cd save-my-money
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root by copying the example file:

```bash
cp .env.example .env
```

Add the required environment variables.

---

## Environment Variables

```env
# Database
DATABASE_URL="your_postgresql_connection_string"

# Better Auth
BETTER_AUTH_SECRET="your_better_auth_secret"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Razorpay Test Mode
RAZORPAY_KEY_ID="rzp_test_your_key_id"
RAZORPAY_KEY_SECRET="your_razorpay_key_secret"
RAZORPAY_WEBHOOK_SECRET="your_webhook_secret"
RAZORPAY_PLAN_ID_PRO="your_pro_plan_id"
RAZORPAY_PLAN_ID_PREMIUM="your_premium_plan_id"

# Google Gemini
GEMINI_API_KEY="your_gemini_api_key"
GEMINI_MODEL="gemini-3.5-flash-lite"
GEMINI_TIMEOUT_MS=25000
```

**Important security notes:**

- Never commit your `.env` file to GitHub.
- Never expose secret keys through `NEXT_PUBLIC_` environment variables.
- Keep your Better Auth secret, Gemini API key, and Razorpay secrets on the server.
- Configure the same required environment variables in your Vercel project before deployment.
- Use Razorpay test credentials when testing the payment integration.

*Make sure `GEMINI_MODEL` matches the model identifier supported by the Gemini API configuration you are using.*

### 4. Set Up the Database

Generate the Prisma Client:

```bash
npx prisma generate
```

Apply existing migrations:

```bash
npx prisma migrate deploy
```

Make sure your PostgreSQL database is accessible through `DATABASE_URL`.

### 5. Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

The application should now be running locally.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Generates Prisma Client and builds the application |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs automated tests |

---

## Testing

The project includes automated test suites using the Node.js test runner and `tsx`.

Run all tests:

```bash
npm test
```

Test suites include:

| Test File | Purpose |
|---|---|
| `subscriptions.test.mjs` | Subscription plans, status logic, and entitlements |
| `transactions.test.mjs` | Transaction validation and operations |
| `quick-add-parser.test.mjs` | Rule-based natural-language parsing |
| `quick-add-flow.test.mjs` | Quick Add review and submission workflow |
| `gemini-quick-add.test.mjs` | Gemini extraction and fallback behavior |
| `category-system.test.mjs` | Category taxonomy and normalization |
| `voice-input.test.mjs` | Voice input language and hook behavior |
| `responsive-ui.test.mjs` | Responsive UI checks |

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| ALL | `/api/auth/[...all]` | Better Auth authentication and session endpoints |
| POST | `/api/quick-add/parse` | Authenticated Gemini-powered transaction parsing |
| POST | `/api/webhooks/razorpay` | Razorpay subscription webhook processing |

The Razorpay webhook handles subscription lifecycle events, including:

- `ACTIVE`
- `AUTHENTICATED`
- `PAST_DUE`
- `PAUSED`
- `HALTED`
- `CANCELLED`
- `EXPIRED`

Webhook requests are signature-verified, and processed events are deduplicated using stored webhook event records.

---

## Security Considerations

Security-sensitive operations are handled on the server wherever applicable.

- Better Auth manages authentication and sessions.
- Protected dashboard functionality requires authenticated access.
- Server-side validation is used for financial data operations.
- Subscription entitlements are checked against database-backed subscription state.
- Razorpay webhook signatures are verified before processing events.
- Webhook event deduplication helps prevent duplicate event processing.
- Gemini and Razorpay secret credentials are kept out of client-side environment variables.

---

## Known Limitations

- Razorpay integration is currently demonstrated in Test Mode; live payment processing has not been claimed.
- Voice input depends on browser support for the Web Speech API.
- Gemini-powered Quick Add requires a valid API key and an available supported model. A local fallback parser is provided for supported parsing scenarios.
- The application requires a configured PostgreSQL database and the required environment variables to run.

---

## Future Improvements

Potential areas for further development:

- More advanced financial insights and spending analysis.
- Improved transaction categorization.
- Additional financial reporting and export options.
- Expanded automation for recurring financial activities.
- Further enhancements to the mobile experience.

---

## Author

**Rishabh Kaushik**

- GitHub: https://github.com/rishavkaushik70
- LinkedIn: https://linkedin.com/in/rishabh-kaushik-dev/
- Portfolio: https://portfolio-rishabh-kaushik.vercel.app/

---

**SaveMyMoney** — Making personal finance tracking smarter, simpler, and more accessible.
