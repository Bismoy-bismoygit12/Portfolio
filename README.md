# Bismoy Bala — Desert Sci-Fi HUD Developer Portfolio & Git-Backed CMS

A futuristic desert sci-fi HUD developer portfolio and database-free GitHub-backed CMS built with React, TypeScript, Vite, Tailwind CSS, GSAP, ScrollTrigger, Framer Motion, Lenis, and Vercel Serverless Functions.

---

## Features

- **Three Complete Visual Themes**: `Night` (`#14100C` / `#E0983F`), `Dune` (`#F3EBDD` / `#B5651D`), and `Basalt` (`#3B3D3F` / `#E7C58F`), persisted across visits.
- **Desert Sci-Fi HUD Interface**: Numbered left navigation rail, bottom section strip, circular targeting reticle around the portrait, chamfered geometric plates, subtle canvas dust particles, and desktop targeting cursor.
- **Portfolio Sections**: Hero, About Dossier & Animated Counters, Technical Loadout (6 categories / 26 skills), Cinematic Project Preview (6 projects + detail drawer), Experience Route Waypoints, Education Plates, Conditional Achievements & Certifications, and Contact Transmission Console.
- **Arcade — Sand Run**: A canvas space shooter in the desert HUD style. Visitors enter a pilot name, get three heart lives, and the top score with the five best pilots is always shown beside the game (shared through Upstash Redis on Vercel).
- **Database-Free `/admin` CMS**: Protected by `scrypt` password hashing, HMAC-signed HTTP-only session cookies, login rate limiting, CSRF/Origin checks, draft/preview/publish Git branch workflow, and GitHub repository image uploads (`public/uploads/...`).

---

## Environment Variables

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `ADMIN_PASSWORD_HASH` | Yes (Production) | `scrypt` password hash (`scrypt$<salt>$<hash>`) for `/admin` login |
| `ADMIN_TOTP_SECRET` | Optional | Google Authenticator key. When set, `/admin` login also needs the 6-digit code |
| `SESSION_SECRET` | Optional | 16+ random characters for signing admin session cookies (defaults to a key derived from `ADMIN_PASSWORD_HASH`) |
| `GITHUB_TOKEN` | Yes (Vercel) | Fine-grained GitHub PAT with `Contents: Read & Write` on this repo |
| `GITHUB_OWNER` | Yes (Vercel) | GitHub username or org owning the repository |
| `GITHUB_REPO` | Yes (Vercel) | Repository name |
| `GITHUB_MAIN_BRANCH` | Optional | Production branch name (default: `main`) |
| `GITHUB_DRAFT_BRANCH` | Optional | Draft CMS branch name (default: `draft`) |
| `GMAIL_USER` | Yes (Contact Form) | Gmail address the contact form sends from |
| `GMAIL_APP_PASSWORD` | Yes (Contact Form) | 16-character Google app password for that Gmail account (needs 2-Step Verification) |
| `RESEND_API_KEY` | Optional | Resend API key, used only when the Gmail values are not set |
| `RESEND_FROM_EMAIL` | Optional | Sender address verified in Resend |
| `CONTACT_TO_EMAIL` | Optional | Recipient inbox (default: `bismoybalaxyz@gmail.com`) |
| `UPSTASH_REDIS_REST_URL` | Yes (Arcade on Vercel) | Upstash Redis REST URL for the shared Sand Run score board (`KV_REST_API_URL` also works) |
| `UPSTASH_REDIS_REST_TOKEN` | Yes (Arcade on Vercel) | Upstash Redis REST token (`KV_REST_API_TOKEN` also works) |

> Never commit `.env` or real credentials to Git.

---

## Local Setup (Windows 11 PowerShell)

### 1. Install Dependencies

```powershell
git clone https://github.com/Bismoy-bismoygit12/<your-repo-name>.git
cd <your-repo-name>
npm install
```

### 2. Generate the Admin Password Hash

Run the included Node helper script and enter your desired admin password (minimum 8 characters):

```powershell
node scripts/hash-password.mjs
```

Copy the printed `ADMIN_PASSWORD_HASH="scrypt$..."` value.

#### Optional: Google Authenticator for `/admin`

To require a 6-digit Google Authenticator code on top of the password:

```powershell
node scripts/setup-authenticator.mjs
```

1. In the Google Authenticator app tap **+**, choose **Enter a setup key**, and type the printed key (type: **Time based**).
2. Add the printed `ADMIN_TOTP_SECRET="..."` line to `.env`, and to Vercel Environment Variables for production, then redeploy.
3. The `/admin` sign-in form now shows a code field. Remove the variable to turn the code off again.

Keep the key private. Anyone who has it can generate valid codes.

### 3. Configure `.env`

Create a `.env` file from `.env.example` in PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

Fill in `ADMIN_PASSWORD_HASH`, and optionally your `GITHUB_*` and `RESEND_*` keys.

### 4. Run Locally

```powershell
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## GitHub & Draft Branch Setup

### 5. Create a Fine-Grained GitHub Token

1. Go to GitHub **Settings -> Developer settings -> Personal access tokens -> Fine-grained tokens**.
2. Select **Only select repositories** and choose your portfolio repository.
3. Under **Repository permissions**, grant **Contents: Read and write** and **Metadata: Read-only**.
4. Copy the token into `GITHUB_TOKEN`.

### 6. Initialize the `draft` Branch

You can let `/admin` create `draft` automatically on first save, or initialize it manually in PowerShell:

```powershell
git checkout -b draft
git push -u origin draft
git checkout main
```

---

## Contact Form Email (Gmail)

### 7. Configure Contact Form Delivery

1. Turn on **2-Step Verification** for the Gmail account at [myaccount.google.com/security](https://myaccount.google.com/security).
2. Create an app password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) and copy its 16 characters.
3. Set `GMAIL_USER` to the Gmail address and `GMAIL_APP_PASSWORD` to the app password, in `.env` locally and in Vercel Environment Variables for production.
4. Optionally set `CONTACT_TO_EMAIL` to the inbox that should receive messages (defaults to `GMAIL_USER`).

Messages arrive from your own Gmail address with the visitor's address in **Reply-To**, so pressing Reply answers the visitor. If the Gmail values are empty, the form falls back to Resend (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`).

---

## Vercel Deployment

### 8. Deploy to Vercel

1. Push your repository to GitHub (`main` branch).
2. Import the repository in [vercel.com](https://vercel.com).
3. Add all environment variables (`ADMIN_PASSWORD_HASH`, `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_MAIN_BRANCH`, `GITHUB_DRAFT_BRANCH`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `CONTACT_TO_EMAIL`) in **Project Settings -> Environment Variables**.
4. Deploy. `vercel.json` routes `/api/*` to Vercel Serverless Functions and `/admin` + `/` to the React SPA.

### 8b. Shared Arcade Top Score (Upstash Redis)

Vercel functions cannot keep files between requests, so the Sand Run score board needs a small Redis database. The free Upstash plan is enough.

1. In the Vercel dashboard open the project, go to the **Storage** tab and choose **Create Database**.
2. Pick **Upstash**, then **Redis**, keep the free plan, and create it.
3. Connect the database to this project (all environments). Vercel adds the REST URL and token variables for you (`KV_REST_API_URL` / `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`; the site reads either pair).
4. **Redeploy** so the new variables are picked up.

Until this is done the game still works, but each visitor only sees the scores from their own device. To clear the board later, delete the `sandrun:scores` key in the Upstash console.

> The Vercel Hobby plan allows 12 serverless functions per deployment. This project uses 11 (`api/**` without `api/_lib`), so keep shared code inside `api/_lib`.

---

## Using the CMS

### 9. Access `/admin`

Navigate to `/admin` (for example `https://your-domain.vercel.app/admin` or `http://localhost:3000/admin`) and sign in with your administrator password.

### 10. Draft, Preview, and Publish

1. Edit any section (Hero, About, Skills, Projects, Experience, Education, Achievements/Certifications, Contact/Social) or upload images.
2. Click **Save Draft** to commit changes to the `draft` branch.
3. Click **Preview** to inspect the draft inside the real public portfolio UI (`/?preview=draft`).
4. Click **Publish** and confirm to merge `draft` into `main`, triggering a fresh Vercel production deployment.

### 11. Recover Previous Content via Git History

Because all content and uploads are stored as Git commits, you can revert any change in PowerShell:

```powershell
git checkout main
git log -n 10 -- src/content/portfolio.json
git checkout <commit-hash> -- src/content/portfolio.json
git commit -m "revert: restore previous portfolio content"
git push origin main
```
