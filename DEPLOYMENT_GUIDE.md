# CQRN Website — Production Deployment & Publishing Guide

This guide explains how to take the **Centre for Qur’anic Reciters, Nigeria (CQRN)** website from development to a secure, live production website.

---

## 1. Pre-Launch Security Setup (Required Before Publishing)

Never deploy with default or weak credentials. The CQRN backend uses **`scrypt`** password hashing and **HMAC-SHA256** signed session tokens (`Authorization: Bearer`).

### Generate a Secure `JWT_SECRET`
Run this command in Windows PowerShell, macOS Terminal, or Linux:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Generate a Secure `ADMIN_PASSWORD_HASH`
Replace `YourStrongPassword!2026` with a unique password of at least 12 characters:

```bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');const h=c.scryptSync('YourStrongPassword!2026',s,64).toString('hex');console.log('scrypt:'+s+':'+h)"
```

Copy the entire printed `scrypt:...` string.

### Required Production Environment Variables
Configure these in your hosting platform's **Secrets / Environment Variables** panel (never commit `.env` to GitHub):

| Variable | Required | Value |
| :--- | :--- | :--- |
| `NODE_ENV` | Yes | `production` |
| `ADMIN_USERNAME` | Yes | Your chosen admin username or email (e.g., `cqrn-admin`) |
| `ADMIN_PASSWORD_HASH` | Yes | The `scrypt:<salt>:<hash>` string generated above |
| `JWT_SECRET` | Yes | The 96-character random hex secret generated above |
| `APP_URL` | Yes | Your live HTTPS domain (e.g., `https://cqrn.org.ng`) for `/sitemap.xml` and `/robots.txt` |
| `DATA_DIR` | Recommended | Path to a persistent disk mount for `cqrn-store.json` (defaults to `./data`) |
| `UPLOAD_DIR` | Recommended | Path to a persistent disk mount for uploaded media (defaults to `./uploads`) |
| `ALLOWED_ORIGINS` | Optional | Comma-separated origins if serving frontend/backend on different domains |

> **First-Run Fallback Note:** If `ADMIN_PASSWORD_HASH` is not set yet on first boot, `/admin/login` displays a one-time **Administrator Setup** screen where you create your admin username and password. Setting `ADMIN_PASSWORD_HASH` in production always overrides the local claimed account and keeps credentials locked to environment secrets.

---

## 2. Option A — Publish Directly from AI Studio

1. Open the **Secrets** panel in AI Studio and add:
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD_HASH`
   - `JWT_SECRET`
2. Click the **Publish** button to deploy the application to a live HTTPS URL (powered by Cloud Run).
3. Visit your live URL and open the small **dashboard icon** in the top-right navigation bar (`/admin/login`) to sign in.

> **Important Note on Persistence:** The included MVP stores data in `./data/cqrn-store.json` and uploaded files in `./uploads/`. On ephemeral serverless containers (including standard stateless Cloud Run instances without a mounted volume or external DB), container restarts can reset local files. For permanent multi-year institutional records (candidate registrations, uploaded photos/videos, blogs), attach persistent storage or migrate the storage layer to a managed database (such as **MongoDB Atlas** or **Firestore**) and object storage (**Cloudinary** or **Cloud Storage**) as outlined in Section 4 below.

---

## 3. Option B — Deploy via GitHub to Render / Railway / VPS

### Step 1: Push Your Code to GitHub
1. Use the **GitHub** sync button in AI Studio (or run `git init`, `git add .`, `git commit -m "Initial CQRN website"`, `git push`).
2. Confirm `.env`, `data/`, and `uploads/` are **not** committed to GitHub.

### Step 2: Deploy on Render (Node.js 22 LTS)
1. Sign in to [Render](https://render.com) → **New +** → **Web Service**.
2. Connect your GitHub repository.
3. Configure:
   - **Runtime:** Node (ensure Node 22.x via `NODE_VERSION=22.14.0` env var or `.node-version`)
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Attach a **Persistent Disk** (e.g., 5 GB mounted at `/var/data/cqrn`) and set:
   - `DATA_DIR=/var/data/cqrn/data`
   - `UPLOAD_DIR=/var/data/cqrn/uploads`
5. Add the environment variables from Section 1 (`NODE_ENV`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, `APP_URL`).
6. Click **Create Web Service**.

### Step 3: Connect Your Custom Domain & HTTPS
1. In your host's **Custom Domains** panel, add your official domain (e.g., `cqrn.org.ng` and `www.cqrn.org.ng`).
2. Add the provided `A` / `CNAME` DNS records at your domain registrar.
3. Wait for automatic TLS/HTTPS certificate provisioning.
4. Update `APP_URL` to `https://cqrn.org.ng` so `/sitemap.xml` and `/robots.txt` emit canonical URLs.

---

## 4. Scaling to Managed Database & Cloud Media Storage

When ready to scale beyond a single persistent disk:

1. **Database (MongoDB Atlas or PostgreSQL/Firestore):**
   - Replace the read/write functions (`loadStore`, `saveStore`, `updateStore`) in `server/store.ts` with Mongoose/database queries using the same schema defined in `src/types/cqrn.ts`.
   - Enable automated daily backups in your database console.
2. **Media Storage (Cloudinary):**
   - Replace `persistUploadedBuffer` and `removeUploadedFileIfLocal` in `server.ts` with Cloudinary `upload_stream` / `destroy` calls using `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
   - Uploaded candidate passport photos and institutional videos will then be delivered via global CDN without touching the server filesystem.

---

## 5. Official Content Launch Checklist

After signing in to `/admin/login`:

1. **Media Library:** Upload the official **CQRN logo** and click **Set Logo**.
2. **Media Library:** Upload an approved **Homepage Hero image or video** and click **Set Hero**.
3. **Page Management:** Enter verified **official contact details** (address, phone, WhatsApp, email, working hours, social links, and optional Google Maps embed URL).
4. **Page Management:** Review the **About Us**, **Vision**, **Mission**, **3 Services**, **Leadership Profiles**, and **Programs & Events**.
5. **Offices & Branches:** Add verified **National Headquarters** and **State Branch Offices**.
6. **Partners:** Add only officially confirmed partner organizations and logos.
7. **Blog Management:** Publish your first official announcement or news article.
8. **Settings:** Verify every item in the **Production Launch Checklist** is green.

---

## 6. Post-Launch Verification

- Visit `/`, `/about`, `/services`, `/offices`, `/blogs`, `/contact`, and `/register` on desktop and mobile.
- Submit a test candidate registration on `/register`, confirm a unique `CQRN-YYYY-XXXXXX` reference number is generated, verify it appears in `/admin/dashboard → Candidates`, export CSV, then delete the test entry.
- Submit a test contact message on `/contact` and verify it appears under `Contact Messages`.
- Submit a test blog comment and verify it stays hidden until approved in `Comments`.
- Confirm `/sitemap.xml` and `/robots.txt` load cleanly over HTTPS.
- Confirm `/admin/login` rejects invalid passwords and enforces rate limiting after repeated failed attempts.
