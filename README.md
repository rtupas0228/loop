# Loop Messenger v2 — Cloudflare Pages edition

This update supports quoted replies, deletion of your own messages for everyone, photo/video attachments, and a new neutral URL. Conversations are still invite-only by secret link; guest identities are browser-local.

## Deploy with a neutral address (no personal name)

1. Extract this ZIP. Create a NEW GitHub repository (private is fine), e.g. loop-messenger-v2. Upload the contents, preserving public/ and functions/ directories. Do not upload the ZIP itself.
2. In Cloudflare, choose **Compute → Workers & Pages → Create application → Pages → Import an existing Git repository**. Choose **Pages**, not Workers or static direct upload.
3. Select your new GitHub repository and choose an available project name, e.g. loop-chatroom. This makes a URL such as https://loop-chatroom.pages.dev/ if available. Choose any neutral name you like; Cloudflare supplies the actual URL.
4. Set Framework preset None, production branch main, build command exit 0, build output directory public, root directory blank. Deploy.
5. For a clean installation create a NEW D1 database (e.g. loop-v2-db) and run schema.sql in its Console. Alternatively, to preserve existing conversations, use your original loop-chat-db and execute migrate-existing-db.sql exactly ONCE, one statement at a time if necessary. Do not run the migration twice. The v2 schema is backward compatible with the older text API.
6. In the new Pages project's Settings → Bindings, add D1 database binding variable DB, selecting the appropriate database.
7. Optional media storage: in Storage & databases → R2, activate R2 if needed (billing setup and usage limits may apply), create PRIVATE bucket loop-media, and leave public access disabled. In the Pages project's Settings → Bindings, add R2 bucket binding variable MEDIA and choose loop-media. Do not use a public bucket URL or API key. Text messaging works without MEDIA; uploads require it.
8. Redeploy after adding bindings and use the production pages.dev URL. Test with two independent browser windows and an invite link.

## Usage
- Reply: click Reply beneath any non-deleted message and write a response.
- Delete: click Delete under your own message and confirm. The content is cleared; other guests see a tombstone. Deletion is not available for other users' messages, and it cannot revoke already copied/downloaded content or backups.
- Photo/video: click + beside the message box, choose a file, add a caption if you wish, then send. JPG/PNG/WebP/GIF up to 10 MB; MP4/WebM/MOV up to 25 MB. Browser playback support varies by codec, especially MOV.
- Invites: share the unique invite link for the chat. It automatically uses your current hostname; no personal account name is embedded in the link when deployed at a neutral pages.dev hostname.
- A new browser or hostname is a new guest profile. To join existing chats after moving hostnames, paste the original invite link into the new app (if connected to the original/migrated database). Display names are not verified; the old browser identity is not automatically transferred.

## Safety and storage
Anyone holding a conversation invite can read and send in that room; attachment URLs use the same secret room capability. No end-to-end encryption, account authentication, broad abuse protection, or guaranteed retention/erasure. Use for trusted small groups, not confidential or corporate customer data. R2 storage/billing and D1/Functions quotas may apply; the simple implementation is not optimized for very large rooms or upload concurrency. Video files are uploaded as-is, not transcoded. Keep the bucket private.

## Test
Node 24: npm test. This exercises the actual API with in-memory SQLite and mock R2, not a live Pages deployment. The UI is plain HTML/CSS/JS.

## Existing Worker alternative
If you prefer the existing workers.dev deployment, maintain the previous root worker.js and wrangler.jsonc, and add an R2 binding named MEDIA to its Wrangler configuration. The Worker routes GET and POST /api/chat to the same onRequest handler. The original workers.dev hostname contains your Cloudflare account subdomain; you may instead attach an owned custom domain to that Worker. This ZIP is specifically the Pages variant and deliberately does not include a Worker config to avoid choosing the wrong runtime.
