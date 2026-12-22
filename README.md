# Bindass Enterprise — Next.js + Supabase + Vercel

A deployable source foundation for the Bindass Enterprise website, visitor authentication, database-backed admin operations and protected portfolio.

## Connected Supabase project

- Project: `bindass-enterprise-production`
- Project ref: `rdizsbtctntqwnrnwzbn`
- Region: Mumbai (`ap-south-1`)
- Organization plan: Free
- API URL: `https://rdizsbtctntqwnrnwzbn.supabase.co`
- Public publishable key is prefilled in `.env.example` (safe for browser use).
- No service-role key or provider secret is included in this repository.

The database migrations have already been applied to the connected project. `supabase/migrations/` contains the ordered migration history for reproducibility. Do not re-run the same migrations manually against the already-migrated production database.

## Stack

- Next.js App Router + TypeScript + React
- Supabase Auth and PostgreSQL
- Row Level Security on all application tables
- Cookie-based server-side sessions with `@supabase/ssr`
- Vercel-compatible deployment

## Implemented in this source

- Premium coffee/off-white and dark-coffee visual direction; responsive landing page
- Services, audiences, leadership board (5), team roster (16), pricing, FAQ and contact sections
- Visitor email or phone OTP authentication flow (real Supabase Auth; no simulated OTP)
- Authenticated enquiry submission and admin enquiry inbox/status changes
- Career listing, application submission and admin application review/status changes
- Admin job-post CRUD, team add/edit/hide/delete, CMS page create/edit/publish/delete
- Blog create/edit/publish/delete and public blog routes
- Portfolio project management and password-protected project access
- Portfolio code stored as a salted bcrypt hash; exactly 20 numeric digits; five failed attempts per 15-minute window are blocked per authenticated account
- Server-side admin authorization requires the configured email and phone to be verified on the same Auth user and a database admin role
- Database function promotes only the exact configured admin identity after both contacts are verified
- Security response headers and origin checks on sensitive API endpoints

## Required setup before public launch

### 1. Supabase Auth providers

In Supabase Dashboard → Authentication → Providers / SMTP settings:

- Configure production email delivery (custom SMTP) and the OTP email template.
- Configure an SMS provider and its credentials/template before phone OTP can work. The current phone OTP implementation is SMS-based; WhatsApp OTP is not configured and requires a supported WhatsApp Business/Twilio WhatsApp delivery integration and approved template.
- Add `https://bindassenterprise.in/**`, the final Vercel deployment URL and local development URL to allowed redirect URLs.
- Set the canonical Site URL to the production domain.

Provider credentials are intentionally not embedded in source and should only be entered in the provider's secure settings UI. The default Supabase email service is not a production email-delivery substitute.

### 2. Admin account activation

1. Deploy the application and set the environment variables below.
2. Open `/login` and sign in using `work.neerajsingh09@gmail.com` with email OTP.
3. Open `/account`, link `+917321973617`, and verify the SMS OTP.
4. The database function grants the admin role only after both exact contacts are verified on the same Auth user.
5. Open `/admin`.

If the phone provider is not configured, admin activation cannot complete. Do not manually bypass the OTP requirement.

### 3. Vercel deployment

1. Create a private GitHub repository and upload this project source.
2. In Vercel, import the repository as a Next.js project.
3. Add these environment variables for Production, Preview and Development as needed:

```env
NEXT_PUBLIC_SUPABASE_URL=https://rdizsbtctntqwnrnwzbn.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_jjTzudaRNVjA70BEsBHuHw_BU2jaLS1
ADMIN_EMAIL=work.neerajsingh09@gmail.com
ADMIN_PHONE=+917321973617
NEXT_PUBLIC_SITE_URL=https://bindassenterprise.in
```

4. Deploy, then configure the final Vercel URL and custom domain in Supabase Auth allowed redirect URLs.
5. Point `bindassenterprise.in` DNS to the Vercel domain as instructed by Vercel.

## Important limitations before launch

- Vercel/GitHub are not connected to this ChatGPT workspace, so no repository push or deployment has been performed.
- Email SMTP and SMS provider credentials are not configured; real OTP delivery is therefore not yet verified. WhatsApp OTP delivery is also not implemented/configured; do not treat the current SMS flow as WhatsApp OTP.
- Admin content editing currently uses secured forms and textareas, not a visual WYSIWYG page builder.
- File uploads, leadership photo/logo assets, transactional email notifications, automated backups, monitoring, CAPTCHA/anti-abuse, accessibility audit and end-to-end tests remain to be configured or completed.
- The portfolio project links were supplied as user-provided work examples; the site does not imply third-party endorsement or partnership.
- Supabase security review currently reports three intentional SECURITY DEFINER RPC warnings. Each function checks the authenticated identity or admin role, but these warnings should be reviewed before launch.
- A successful deployment and production-ready status must not be claimed until dependencies install, `npm run build` passes, provider delivery is tested, and the deployed domain is verified.

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Live database data currently provisioned

- 5 leadership records and 16 team records
- 3 published career openings
- 20 portfolio project links behind the access-code check
- One portfolio password hash configured in the live database; no plaintext password is stored in the database
- CMS and blog tables are ready; no CMS pages or blog articles have been authored yet

The initial portfolio password is the previously agreed code. Rotate it from `/admin` after admin activation if you want to change it.
