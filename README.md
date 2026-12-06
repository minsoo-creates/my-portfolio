# Minsoo Ku’s Portfolio

Personal portfolio for Minsoo Ku, a University of Maryland computer science student
expecting to graduate in May 2027. The site features software engineering work,
technical support and student leadership experience, and projects including GhostDieDie and RouteN.

[Visit the portfolio](https://minsooku.netlify.app)

## Local development

```sh
npm ci
npm run dev
```

Run `npm run lint` to check the source and `npm run build` to generate `dist/`.
Use `npm run preview` to preview the production build.

## YouTube Music playlist integration

Enable [YouTube Data API v3](https://developers.google.com/youtube/data/getting-started)
and add a YouTube Data API key as the secret `YOUTUBE_API_KEY` in the Netlify
Functions environment. Redeploy the site to apply the key. The function returns
the four most recently added tracks from the shared playlist and caches them for
10 minutes. The home card shows those tracks with artwork and links to the
playlist in YouTube Music.

## Daily Reflection

Add or edit a dated text file in [src/content/reflections](src/content/reflections/README.md).
Write the title on the first line and the reflection below it. Push to `main`
to publish changes to `/daily-reflection`.

## Contact form

The form uses EmailJS. Set these variables in a local `.env` file or in the
hosting environment before building.

```dotenv
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

Configure the EmailJS template with `{{name}}`, `{{email}}`, `{{message}}`,
and `{{time}}`.

## Content

Edit the portfolio sections in `src/components/`. Replace
`public/minsoo-ku-resume.pdf` to update the downloadable resume at the same URL.

### Home layout

Keep the compact 42 px desktop navigation. The home grid has six equal
columns on desktop. The introduction spans two, followed by Days alive,
Education, and a two-column YouTube Music playlist. Experience spans two on
the left of the second row, with Contact directly below. Content Creator
and GhostDieDie sit above the portfolio project and RouteN in the middle
columns. Technical skills spans two columns and two rows on the right and
shows the full list by default.
Keep the side margins even, with a slightly larger gap above the grid. On
mobile, let cards grow with their content and stack in one column.

On desktop, the six Experience cards sit in an even two-column, three-row
grid. Match the left and right insets to the column gap, and keep the row
spacing even vertically.
Experience cards show the role, organization, and dates. Select a card to
open its description and any available photo in a dialog over the home page.
Project cards use the same dialog for descriptions, images, and links.

## Instagram activity on Netlify

The Instagram card links to @minsoo.in.us. To show follower and post counts,
connect that account to the Meta app. For
[Unified Login](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started),
create a configuration with the Instagram account asset and grant `instagram_basic`
for account data. Add @minsoo.in.us as an Instagram Tester, accept the invitation
on Instagram, and generate the system-user access token in the app dashboard.

Set these Netlify environment variables and redeploy. Use the Functions scope
if your Netlify plan allows choosing scopes.

- `INSTAGRAM_LOGIN_MODE`: set to `unified` for a Unified Login token. For an
  existing Instagram Login setup, use `instagram` or leave it unset.
- `INSTAGRAM_USER_ID`: the professional Instagram account ID for @minsoo.in.us.
  For Unified Login, use the ID from
  [`/me/assigned_instagram_accounts`](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started#instagram-account-ids).
- `INSTAGRAM_ACCESS_TOKEN`: the system-user access token for Unified Login, or
  the long-lived Instagram User access token for an Instagram Login setup.

The public function caches current counts and weekly changes for five minutes.
For follower growth, it uses Meta Insights for the previous seven complete UTC
days. The token needs `instagram_manage_insights` with Unified Login or
`instagram_business_manage_insights` with Instagram Login.

On published deploys, `instagram-snapshot` records both counts daily at midnight
UTC in Netlify Blobs. The snapshots provide the weekly post count change and also
provide the follower change when Insights is unavailable. The Vite development
server uses the deployed public endpoint for local previews.

The daily follower chart requests the same Insights metric separately for the
previous seven complete UTC dates. It refreshes while the page is visible and
keeps unreported days blank until Meta provides their data.

## Recent purchases

The home page shows three manually selected highlights from
[src/data/purchaseHighlights.json](src/data/purchaseHighlights.json). Each
public entry contains a short name, purchase month, and an optional description. Leave a slot as null
until its entry is approved for the site. The previous Google Sheet feed is
documented in [the purchase feed guide](integrations/purchases/README.md).

## ChatGPT token activity

The homepage reads daily totals from the site's Netlify Blobs store and uses
the bundled snapshot until the first successful upload. On the Mac, keep the
account signed in to the Codex CLI. The uploader sends only each day's date and
token total. Codex authentication stays on the Mac.

Set the same randomly generated `TOKEN_ACTIVITY_SYNC_KEY` in the Mac's private
`.env` file and the production Netlify project's Functions environment. Deploy
the code once after setting the Netlify variable. To run a manual sync from the
portfolio folder, run `npm run usage:sync`. After setup, each sync updates the
live card without a Git push or redeploy. `npm run usage:refresh` still updates
only the bundled snapshot for local use.
