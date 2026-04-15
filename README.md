# ReplyDost — Instagram DM Automation for Creators

> Auto-reply to every Instagram comment with a personalized DM. Free forever.

Built by an Indian creator, for Indian creators.

## Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/replydost.git
cd replydost
npm install
cp .env.example .env.local
```

### 2. Set up services (do these first — they have wait times)
- [ ] Buy domain at Namecheap/GoDaddy and point to Vercel
- [ ] Create Facebook Page + link to your Instagram Professional account
- [ ] Register Meta Developer App at [developers.facebook.com](https://developers.facebook.com)
- [ ] Submit Meta app for review (takes 2-4 weeks)
- [ ] Create [Clerk](https://clerk.com) app
- [ ] Create [Supabase](https://supabase.com) project
- [ ] Create [Upstash QStash](https://console.upstash.com/qstash) account
- [ ] Create [Razorpay](https://razorpay.com) account + complete KYC
- [ ] Create [PostHog](https://posthog.com) project

### 3. Database setup
In Supabase SQL Editor, run in this order:
1. `supabase/schema.sql`
2. `supabase/functions.sql`
3. `supabase/rls.sql`

### 4. Fill in `.env.local`
See `.env.example` for all required variables.

### 5. Local development
```bash
# You need ngrok for Meta webhooks to reach your local machine
ngrok http 3000
# Set NEXT_PUBLIC_APP_URL=https://your-ngrok-url.ngrok.io in .env.local

npm run dev
```

### 6. Deploy to Vercel
```bash
vercel --prod
```

## Architecture

```
Instagram Comment
    ↓ (Meta webhook)
POST /api/webhooks/instagram
    ↓ (verify signature, log event, match keyword)
dm_logs table (status: queued)
    ↓ (Upstash QStash)
POST /api/queue/send-dm
    ↓ (Instagram Graph API)
DM delivered ✓
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 + Tailwind CSS |
| Auth | Clerk |
| Database | Supabase (PostgreSQL) |
| Payments | Razorpay |
| Hosting | Vercel |
| Queue | Upstash QStash |
| Analytics | PostHog |

## License

MIT — use it, fork it, self-host it.
