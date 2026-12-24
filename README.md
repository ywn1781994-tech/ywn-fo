# YWN Front Office — FO PMS v9 (Security Hardened)

## Security Improvements in v9
1. **SHA-256 Password Hashing:** `assets/data/data.json` no longer stores plain-text passwords for users or the Admin Console. User management UI masks passwords as `SHA-256 Protected`.
2. **Serverless GitHub Proxy (`/api/github-sync.js`):** Allows syncing `assets/data/data.json` without exposing your GitHub PAT in the browser. Set these Vercel Environment Variables:
   - `GITHUB_OWNER`
   - `GITHUB_REPO`
   - `GITHUB_BRANCH` (default: `main`)
   - `GITHUB_TOKEN` (Fine-grained PAT with Contents Read/Write only)
3. **HTTP Security Headers (`vercel.json`):** Adds `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
4. **Brute-Force Lockout & Auto-Logout:** 5 failed login attempts trigger a 30-second cooldown, and 15 minutes of inactivity automatically logs the user out.
5. **PII Masking:** NRC/Passport numbers in the Customers directory are masked for non-`admin`/`manager` roles.
