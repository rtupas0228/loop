# Loop — chat together

A responsive, guest-based messaging app for Cloudflare Pages with persistent D1 storage. It supports separate conversations, invite links, two-way text messaging, emojis, saved conversation shortcuts, and search of loaded messages. New messages are fetched approximately every four seconds while a conversation is open.

## 1. GitHub

1. Download the ZIP and extract it.
2. Create a new GitHub repository (private or public), for example `loop-chat`.
3. Upload the **contents** of the extracted ZIP into the repository root. Do not upload the ZIP itself. Preserve the `public` and `functions` folders. Commit to `main`.
4. Check the repo root has `public/`, `functions/`, `schema.sql`, `package.json`, and `README.md`.

## 2. Cloudflare Pages

1. Sign in at https://dash.cloudflare.com/.
2. Open **Workers & Pages → Create application → Pages → Import an existing Git repository**.
3. Connect GitHub and choose your repository.
4. Use these build settings:

| Setting | Value |
|---|---|
| Production branch | main |
| Framework preset | None |
| Build command | exit 0 |
| Build output directory | public |
| Root directory | Leave blank (repository root) |

5. Save and deploy. Your site will get a public HTTPS `*.pages.dev` URL. No Cloudflare Access login is required unless you enable Access. The front end opens immediately, but chat will not work until D1 is configured.

## 3. Create the D1 database

1. In the Cloudflare dashboard, navigate to **D1 SQL database** (under Storage & databases in some dashboard versions).
2. Click **Create database**, name it `loop-chat-db`, and create it.
3. Open that database and go to **Console**.
4. Open the included `schema.sql` on your computer. Copy its SQL content into the console and click **Execute**. If your console only accepts one statement at a time, execute each semicolon-terminated statement separately, from top to bottom. Confirm the rooms and messages tables exist.
5. Go back to **Workers & Pages → your Pages project → Settings → Bindings → Add → D1 database bindings**.
6. Set the variable name to **DB** (uppercase, exactly). Select `loop-chat-db`. Save the production binding.
7. Redeploy the production deployment. If there is no redeploy option, push a small new commit to the GitHub repo.

## 4. Test with incognito

1. Open your production `*.pages.dev` URL in a regular browser tab.
2. Set your guest name, such as Rina, and create a conversation.
3. Select **Invite** to copy a conversation link.
4. Open a private/incognito window and paste that exact invite link. Use a different name, such as Guest.
5. Send a message from each window. Both windows should see the messages in approximately four seconds.
6. Reload and reopen that invite link: messages are stored in Cloudflare D1 and survive reloads. Private browser profiles and chat shortcuts are erased on closing the incognito session; use the invite link again to rejoin.

## Important notes

- Anyone with a conversation's secret invite link can read its history and send messages. Share only with intended people. Guest display names are not verified and are not unique. No password, contact directory, verified accounts, read receipts, voice/video calling, attachments, message deletion or end-to-end encryption is included.
- Use for a small trusted group or testing, not confidential customer data. The app stores message contents in D1. The database owner can read them. This starter includes basic per-visitor sending limits, but not comprehensive abuse protection, moderation or retention controls. Cloudflare usage limits may apply; frequent polling consumes function/database requests.
- Opening index.html directly will only show the interface; backend functionality needs Cloudflare Pages Functions and a D1 database binding.
- If the site opens but chat returns a backend error, confirm `functions/api/chat.js` is at the repository root under `functions`, `public/_routes.json` is present, and the deployment output directory is `public`.
- If the error says database not connected, confirm the production binding is named `DB` and redeploy. If it says schema not applied, execute `schema.sql` on the same database.
- If the Incognito window asks you to sign in to Cloudflare, use the public production URL, and check that Cloudflare Access is not intentionally enabled on that URL.
- The UI uses no third-party runtime libraries, fonts or CDN scripts.

## Source files

- `public/index.html` — chat interface
- `public/style.css` — responsive design
- `public/app.js` — conversations, guest profiles, message sync and invites
- `public/_headers` — browser security headers
- `public/_routes.json` — invoke Pages Functions only for API routes
- `functions/api/chat.js` — database-backed Pages Function
- `schema.sql` — D1 database schema
- `tests/chat.test.js` — automated backend integration test using Node's built-in SQLite (Node 24)
- `package.json` — test command; no runtime dependencies

Run `npm test` with Node.js 24 to test the API against an in-memory SQLite adapter.

Official setup references:
- https://developers.cloudflare.com/pages/framework-guides/deploy-anything/
- https://developers.cloudflare.com/pages/functions/bindings/
- https://developers.cloudflare.com/d1/get-started/
