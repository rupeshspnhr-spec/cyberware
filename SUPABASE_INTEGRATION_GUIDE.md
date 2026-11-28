# CyberAware Centralized Cloud Backend & Database Guide
**Multi-Platform Synchronization between Website & Windows Desktop Application**

---

## 1. Architecture Overview
CyberAware operates across two primary client interfaces:
1. **The Web Application** (React 18 + Vite running in browsers)
2. **The Windows Desktop Application** (Electron runtime running on Windows 10 & 11)

To ensure that accounts created, threat scans conducted, and safety test scores earned on either interface are instantly and automatically accessible on the other, both clients connect to a common **Supabase PostgreSQL** cloud backend.

```
                  ┌───────────────────────────────┐
                  │    Supabase Cloud Backend     │
                  │  - Supabase Auth (Shared ID)  │
                  │  - PostgreSQL 15 + RLS        │
                  │  - Realtime Publications      │
                  └───────────────▲───────────────┘
                                  │
                  ┌───────────────┴───────────────┐
                  │   Secure HTTPS / WSS APIs     │
                  └───────▲───────────────▲───────┘
                          │               │
     ┌────────────────────┴───┐       ┌───┴───────────────────┐
     │  CyberAware Website    │       │ CyberAware Desktop    │
     │  (Vite + React Web)    │       │ (Windows Electron App)│
     └────────────────────────┘       └───────────────────────┘
```

---

## 2. Shared Cloud Database Schema

The database design directly maps to all user-facing features of CyberAware:

| Table | Description | Key Columns |
|---|---|---|
| `public.profiles` | Synchronized user accounts | `id (UUID = auth.users.id)`, `name`, `email`, `role`, `avatar_bg`, `created_at` |
| `public.user_preferences` | Theme and UI choices | `user_id`, `theme_mode` (`dark` / `light`), `theme_bg` (`slate` / `navy` / `oled` / `warm`) |
| `public.learning_progress` | Module reviews and quiz summary | `user_id`, `reviewed_threat_ids`, `checked_tip_ids`, `quiz_attempts`, `best_quiz_percentage`, `last_quiz_score` |
| `public.message_scans` | Scanned SMS, WhatsApp, & email audit records | `id`, `user_id`, `snippet`, `full_text`, `risk_level`, `indicative_score`, `indicator_count`, `summary`, `created_at` |
| `public.url_scans` | Scanned link evaluations | `id`, `user_id`, `url`, `hostname`, `risk_level`, `indicative_score`, `explanation`, `created_at` |
| `public.quiz_attempts` | Individual quiz test attempts | `id`, `user_id`, `score`, `total`, `percentage`, `difficulty`, `created_at` |

---

## 3. Strict Row Level Security (RLS)

Security is paramount. The database enforces PostgreSQL Row Level Security (RLS) across all six tables:
- Authenticated users can **only** read, insert, update, or delete records where `auth.uid() = user_id` (or `id` for profiles).
- One user cannot view or modify another user's scan history or quiz attempts.
- No sensitive service-role keys are exposed in the client code or Windows installer bundle; only the public anonymous key is used.

---

## 4. Setup in 3 Simple Steps

### Step 1: Create a Free Supabase Project
1. Visit [https://supabase.com](https://supabase.com) and create or log into your account.
2. Click **New Project**, choose an organization and name (e.g. `cyberaware-db`), and set a secure database password.
3. Choose a region closest to your users (e.g., `ap-south-1` Mumbai).

### Step 2: Apply the Database Schema
1. Open your project in the Supabase Dashboard.
2. Click on the **SQL Editor** icon in the left navigation sidebar.
3. Click **New query**, open the [`supabase_setup.sql`](./supabase_setup.sql) file located in this repository, paste the entire SQL code into the editor, and click **Run**.
4. You will see "Success. No rows returned." All tables, RLS policies, auto-provisioning triggers, and Realtime publications are now active!

### Step 3: Configure Environment Variables
1. In your Supabase Dashboard, go to **Project Settings** (gear icon) -> **API**.
2. Copy the **Project URL** (e.g. `https://xyzabcdefghijklm.supabase.co`).
3. Copy the **Project API keys -> anon public key**.
4. Open `.env` in the CyberAware project directory and paste:
   ```env
   VITE_SUPABASE_URL="https://your-project-id.supabase.co"
   VITE_SUPABASE_ANON_KEY="your-anon-public-key-here"
   ```
5. Build or start the app:
   ```bash
   npm run build
   # or to start local dev:
   npm run dev
   ```

---

## 5. Verification & Realtime Cross-Platform Flow

### Testing Multi-Platform Synchronization:
1. **Web Registration**: Open the website at `http://localhost:3000`. Click **Sign In** -> **Create Account**. Register an account (e.g., `alex@test.com`).
2. **Perform an Action on Web**: Go to **Message Check** and analyze a suspicious KYC phishing message. Notice it immediately saves to your **History** tab with a "Cloud Synchronized" badge.
3. **Launch the Windows Desktop App**: Launch CyberAware on Windows.
4. **Sign In on Desktop**: Click **Sign In** and sign in with `alex@test.com` and the same password.
5. **Instant Synchronization**: Open the **History** tab in the desktop application. The exact scan performed on the website appears automatically.
6. **Bi-directional Sync**: Complete a Safety Quiz on the desktop app. Check the website: the quiz score and learning progress update automatically via Realtime PostgreSQL subscriptions without needing to refresh!

---

## 6. Offline and Fallback Resilience
- If Supabase credentials are not configured, or if the device temporarily loses internet connection, CyberAware displays a clear "Local Mode" badge.
- Pre-existing local scans and demo accounts (Aditi Sharma, Rahul Kumar) remain functional offline.
- When an authenticated user signs in for the first time on a machine with prior local scans, CyberAware's `migrateLocalDataToCloud()` function automatically uploads the local records to Supabase so no past audit history is lost.
