# Bismillah — 3D Luxury Muslim Wedding Invitation Platform

A production-ready **3D Luxury Muslim Wedding Invitation SaaS** built with **Next.js (App Router)**, **Tailwind CSS**, **Three.js**, **GSAP (`ScrollTrigger`)**, and **Lucide Icons**, backed by **Google Sheets** (`Code.gs`) as a zero-cost database and configured for free **Vercel (`*.vercel.app`)** hosting.

---

## Architecture & Strict Separation

- **Public Guest Card (`/i/[slug]`):** Renders only the finished luxury 3D invitation (or the serene *Alhamdulillah* expired keepsake page). Contains **zero** customize, edit, or admin controls.
- **Private Admin Portal (`/admin`):** Protected by `ADMIN_PASSWORD` + an HTTP-only HMAC-signed session cookie. Allows creating, editing, previewing, copying client handover messages, and deleting wedding cards.
- **Google Sheets Database (`Weddings` tab):** Connected server-side via [apps-script/Code.gs](apps-script/Code.gs) using `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` (never exposed to the browser).

---

## 1. Google Sheets & Apps Script (`Code.gs`) Setup (2 Minutes)

1. Create a new **Google Sheet** (any name, e.g., `Bismillah Weddings DB`).
2. Open **Extensions → Apps Script**.
3. Replace the default `Code.gs` contents with the complete code from [`apps-script/Code.gs`](apps-script/Code.gs) and save (`Ctrl+S`).
4. In Apps Script, open **Project Settings** (gear icon) → **Script Properties** → **Add script property**:
   - **Property:** `APPS_SCRIPT_SECRET`
   - **Value:** A strong random string (e.g., 32+ hex chars; you will use this exact value in `.env.local` and Vercel).
5. In the Apps Script editor toolbar, select the function **`initializeSheetOnce`** and click **Run** (grant spreadsheet permissions when prompted). This creates the **`Weddings`** tab with all 21 columns and freezes row 1.
6. Click **Deploy → New deployment**:
   - **Select type:** Web app
   - **Execute as:** Me
   - **Who has access:** Anyone
7. Click **Deploy**, authorize if prompted, and copy the **Web app URL** (ending in `/exec`).

---

## 2. Local Development Setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` with your real values:
- `APPS_SCRIPT_URL`: your `/exec` URL from step 7
- `APPS_SCRIPT_SECRET`: the exact secret from Apps Script Script Properties
- `ADMIN_PASSWORD`: your Admin login password
- `SESSION_SECRET`: another random 32+ char secret
- `NEXT_PUBLIC_SITE_URL`: `http://localhost:3000` locally (or your `https://[brand-name].vercel.app` in production)
- `NEXT_PUBLIC_DEFAULT_TZ`: `Asia/Karachi` (default)
- `NEXT_PUBLIC_DEFAULT_TZ_OFFSET`: `+05:00` (default)

Run locally:
```bash
npm run dev
```

Run tests & build check:
```bash
npm test
npm run typecheck
npm run build
```

---

## 3. Free Vercel Deployment Guide (Under 5 Minutes)

1. **Push to GitHub:** Ensure `.env.local` is ignored (it is in `.gitignore`) and push this repo to GitHub.
2. **Import into Vercel:**
   - Sign in at [vercel.com](https://vercel.com) with GitHub.
   - Click **Add New → Project** and select your repository.
   - Set your project name to `[brand-name]` so your free domain becomes `https://[brand-name].vercel.app`.
3. **Add Environment Variables in Vercel (Project → Settings → Environment Variables):**
   - `APPS_SCRIPT_URL`
   - `APPS_SCRIPT_SECRET`
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
   - `NEXT_PUBLIC_BRAND_NAME`
   - `NEXT_PUBLIC_SITE_URL` (`https://[brand-name].vercel.app`)
   - `NEXT_PUBLIC_DEFAULT_TZ` (`Asia/Karachi`)
   - `NEXT_PUBLIC_DEFAULT_TZ_OFFSET` (`+05:00`)
4. **Deploy:** Click **Deploy**. In ~60 seconds your platform is live:
   - Private Admin Portal: `https://[brand-name].vercel.app/admin`
   - Public Guest Cards: `https://[brand-name].vercel.app/i/[slug]`
