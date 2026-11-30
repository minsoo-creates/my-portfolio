# Minsoo Ku’s Portfolio

Personal portfolio for Minsoo Ku, a University of Maryland computer science student
expecting to graduate in May 2027. The site features software engineering work,
technical support and student leadership experience, and projects including GhostDieDie,
Pop, and RouteN.

[Visit the portfolio](https://minsooku.netlify.app)

## Local development

```sh
npm ci
npm run dev
```

Run `npm run lint` to check the source and `npm run build` to generate `dist/`.
Use `npm run preview` to preview the production build.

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
