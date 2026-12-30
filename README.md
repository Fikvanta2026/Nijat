# Nijat (निजात) — Islamic Debt Relief Planner

A mobile-first PWA for planning debt repayment. Files: `index.html`, `manifest.json`, `sw.js`, `README.md`.

## 1. Set up Firebase
1. Open https://console.firebase.google.com and **Add project**.
2. **Project settings → Your apps → Web (`</>`)**. Register the app and copy the `firebaseConfig`.
3. Paste it over the `firebaseConfig` block at the top of the `<script>` in `index.html`.
4. **Authentication → Sign-in method → Google → Enable**. Do not enable any other method.
5. **Firestore Database → Create database** (production mode; `asia-south1` is close to India).
6. **Firestore → Rules**: replace with this and **Publish**. Without it, sync will fail.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null
        && request.auth.uid == uid
        && request.auth.token.firebase.sign_in_provider == 'google.com';
    }
  }
}
```

## 2. Upload to GitHub
1. On GitHub choose **New repository**, for example `nijat`.
2. **Add file → Upload files**, drop in all four files, then **Commit changes**.

## 3a. Deploy with GitHub Pages
**Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.**
Your link will be `https://USERNAME.github.io/nijat/`.

## 3b. Or deploy with Vercel
At https://vercel.com choose **Add New → Project**, import the repository, set Framework Preset to **Other**, then **Deploy**.

## 4. Add Authorized Domains (required for login)
**Firebase → Authentication → Settings → Authorized domains → Add domain**
- `USERNAME.github.io` (domain only, no `https://` and no `/nijat`)
- `your-project.vercel.app`
- `localhost` if you test locally (`python3 -m http.server`, then open http://localhost:8000)

Opening `index.html` directly as a file will not work.

## If login fails on some phones
The app uses a popup, and falls back to redirect if the popup is blocked. Browsers that block
third-party storage (notably Safari) can break the **redirect** fallback when `authDomain`
differs from your website's domain. Popup login is not affected by this. To fix redirect on
Vercel, add a `vercel.json` file, set `authDomain` to your `.vercel.app` domain, and add
`https://your-project.vercel.app/__/auth/handler` to the Google OAuth client's redirect URIs:

```json
{ "rewrites": [ { "source": "/__/auth/:path*", "destination": "https://YOUR_PROJECT.firebaseapp.com/__/auth/:path*" } ] }
```

Also open the site in Chrome or Safari, not inside WhatsApp's or Instagram's built-in browser.

## Updating
After changing files, raise `VERSION` in `sw.js` (for example `nijat-v1.0.1`).

## Data
- Stored in Firestore at `users/{uid}` and cached in the browser's `localStorage` (and Firestore's offline cache).
- Schema: `{ version, profile, income, debts, payments, updatedAt }`. New modules can add new keys; existing ones are preserved.
- If two devices edit while one is offline, the last write to reach the server wins.
- Logging out does not erase the offline cache. On a shared phone, clear the site data afterwards.
- As the Firebase project owner you can read users' data in the console. Tell your users this.

## Good to know
Plans are estimates. The app is a planning aid, not a fatwa or legal or financial advice.
