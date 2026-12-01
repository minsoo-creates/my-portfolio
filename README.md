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

## YouTube Music playlist

Enable [YouTube Data API v3](https://developers.google.com/youtube/data/getting-started)
and add a YouTube Data API key as the secret `YOUTUBE_API_KEY` in the Netlify
Functions environment. Redeploy the site to apply the key. The Now page reads
the four most recently added tracks from the shared playlist. Netlify caches the
feed for 10 minutes. If the feed is unavailable, the card shows a saved preview.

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

## Instagram activity on Netlify

The Instagram card links to @minsoo.in.us. To show follower and post counts and recent videos,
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

For per-video views on Now, enable `instagram_manage_insights` in the Unified
Login configuration (`instagram_business_manage_insights` for Instagram Login).
Authorize the account again with the updated permission, then replace the
token in Netlify and redeploy. If Insights is unavailable, the videos still
appear without a view count.

The token belongs in Netlify environment variables. The function returns the
public counts and recent videos with public Instagram links. Home shows up to two
and Now shows up to six. It caches
successful responses for five minutes. The thumbnails link directly to the
original posts on Instagram. If the media request fails, the card still displays
the counts. The Vite development server uses the deployed public endpoint for
local previews.

## Recent purchases

The optional Recent purchases card on `/now` shows reviewed items from a
private Google Sheet. Setup and approval instructions are in
[the purchase feed guide](integrations/purchases/README.md).
