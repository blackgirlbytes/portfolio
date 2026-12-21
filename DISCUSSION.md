# Article discussions

The article export adds public/discussion.js to each standalone article. Native likes and comments use the existing private Vercel Blob store, one JSON document per article. Likes are per browser and article. Clearing browser data or switching devices resets the browser's identity. No account or email is required. Rate limits use hashed, daily address buckets per article, pruned on subsequent writes. These are lightweight spam controls, not proof of unique identity.

## Moderation dashboard

Most comments publish immediately. Four or more links, a URL in the author name, repeated blocks or common solicitation phrases are held for review. The rules can miss spam or flag genuine comments. The hidden bot field and rate limits reject submissions outright. Bluesky conversations remain on Bluesky.

Open https://www.blackgirlbytes.com/admin/ to review, publish, hide or permanently remove website comments. Sign-in is required only for moderation. The owner is GitHub user ID 22990146. Sessions last 30 days unless signed out or the secret is rotated. No GitHub access token is saved.

For production, register a dedicated GitHub OAuth app at https://github.com/settings/applications/new with homepage https://www.blackgirlbytes.com/ and callback https://www.blackgirlbytes.com/api/admin/ including the trailing slash. Set the following server-only Vercel production variables before deploying.

- ADMIN_GITHUB_ID for the OAuth client ID
- ADMIN_GITHUB_SECRET for the OAuth client secret
- ADMIN_SESSION_SECRET for a random session password generated with openssl rand -hex 32

Without these variables the dashboard API refuses access. The visitor and comment endpoints use the existing private Blob store independently.

## Optional terminal moderation

From the portfolio directory with the Vercel CLI signed in and linked to the production project, list the private queue. Treat displayed names and messages as untrusted text.

```sh
vercel env run -e production -- node scripts/comments.cjs pending
```

Use the printed slug and id in place of SLUG and ID. Approval makes the message public. Removal permanently deletes the message, including an already approved one. Use all to find an approved comment.

```sh
vercel env run -e production -- node scripts/comments.cjs approve SLUG ID
vercel env run -e production -- node scripts/comments.cjs all
vercel env run -e production -- node scripts/comments.cjs remove SLUG ID
```

Check manually. There are no notifications. The approval queue holds 100 pending comments per article. At higher traffic, move likes and comments into indexed tables to avoid rewriting a whole thread on each interaction.

## Bluesky

The browser fetches public top-level text replies and like counts from Bluesky as readers approach the discussion. Labeled replies are skipped. Full threads and replies stay on Bluesky. Removing a post ID from lib/bluesky.json alone will not suppress an automatic match.

Vercel and GitHub Actions builds look for direct links in the most recent two feed pages from @blackgirlbytes.bsky.social. Run the following locally to persist older matches in lib/bluesky.json and review the diff before committing.

```sh
node scripts/bluesky.mjs 40
```

To connect a share without a recognized URL, add the last segment of your Bluesky post URL to the article slug's array in lib/bluesky.json. Rebuild. Only posts from the configured account are fetched.

## Local preview

```sh
PAGES_BASE_PATH=/portfolio npm run build
node scripts/preview-discussion.cjs
```

Open http://127.0.0.1:4318/portfolio/writing/building-a-baby-registry-with-my-voice/index.html#discussion. Open http://127.0.0.1:4318/portfolio/admin/ to manage the temporary local comments without authentication. All preview data disappears on restart. Bluesky data is real. Run node --test tests/*.test.cjs for mocked storage and moderation tests.
