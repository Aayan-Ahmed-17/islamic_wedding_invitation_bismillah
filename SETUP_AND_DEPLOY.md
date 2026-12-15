# Setup & Deployment Guide — Integrated Weddings + Mehfil-e-Naat Platform

This repository runs **both** 3D invitation platforms inside one unified Next.js deployment, backed by **two separate Google Sheets**:

1. **Weddings Sheet (`Weddings` tab)** → connected via `APPS_SCRIPT_URL` (`apps-script/Code.gs`)
2. **Mehfil-e-Naat & Bayan Sheet (`Events` tab, 22 columns)** → connected via `EVENTS_APPS_SCRIPT_URL` (`google-apps-script/Code.gs`)

Both share one private `/admin` dashboard (with a **Mehfil-e-Naat & Bayan | Weddings** tab switcher) and one clean guest URL pattern `/i/[slug]`.

---

## Step 1 — Create the Separate `Events` Google Sheet (2 Minutes)

Your existing **Weddings** Google Sheet does **not** need any changes.

1. Create a **brand-new Google Sheet** (e.g. `Mehfil-e-Naat Events DB`).
2. Open **Extensions → Apps Script**.
3. Delete the placeholder code in `Code.gs` and paste the complete contents of [`google-apps-script/Code.gs`](google-apps-script/Code.gs). Save (`Ctrl+S`).
4. Go to **Project Settings (gear icon) → Script Properties → Add script property**:
   - **Property:** `APPS_SCRIPT_SECRET`
   - **Value:** Reuse your existing `APPS_SCRIPT_SECRET` (or generate a dedicated one and set `EVENTS_APPS_SCRIPT_SECRET` in Vercel).
5. In the Apps Script editor toolbar, select **`initializeSheetOnce`** and click **Run** (authorize permissions when prompted). This creates the **`Events`** tab with all 22 columns and freezes row 1.
6. Click **Deploy → New deployment**:
   - **Type:** Web app
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
7. Copy the deployed **`/exec`** Web App URL.

---

## Step 2 — Add Environment Variables (Local & Vercel)

### Local (`.env.local`)
Add these two lines to your existing `.env.local`:
```env
EVENTS_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_EVENTS_DEPLOYMENT_ID/exec
EVENTS_APPS_SCRIPT_SECRET=<same secret you saved in the Events Apps Script>
```

### Vercel (Production)
1. Open your existing Vercel project → **Settings → Environment Variables**.
2. Add:
   - `EVENTS_APPS_SCRIPT_URL` = your new `/exec` URL from Step 1
   - `EVENTS_APPS_SCRIPT_SECRET` = your Events Apps Script secret (optional if identical to `APPS_SCRIPT_SECRET`)
3. Push to `main` (or click **Redeploy** in Vercel **Deployments**) so the new env vars take effect.

---

## Step 3 — Create & Share a Mehfil-e-Naat Invitation

1. Open `https://your-domain.vercel.app/admin` and sign in with `ADMIN_PASSWORD`.
2. Switch to the **Mehfil-e-Naat & Bayan** tab and click **New Mehfil Event**.
3. Enter Event Title, Host Name, Wax Seal Monogram (`ﷺ` or initials), Date (`expires_at` auto-sets to next day `23:59:00+05:00`), Speakers 1 & 2, the 4 timeline timings, Venue, Google Maps URL, and Closing Dua.
4. Save to write directly to the `Events` Google Sheet and copy the ready-made **WhatsApp Handover Message** with `/i/[slug]`.
5. All existing Wedding URLs (`/i/...`) continue working unchanged from your original Weddings Google Sheet.
