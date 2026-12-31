# Lee Jia Jing's portfolio

This repository contains the source code for [leejiajing.com](https://leejiajing.com/),
my personal portfolio. I built it with SvelteKit, Svelte, TypeScript and Tailwind CSS.

## Local development

Use npm with Node.js 20.19 or later in the 20.x series, or Node.js 22.12 or newer.

```sh
git clone https://github.com/wckipedia/leejiajing.com.git
cd leejiajing.com
npm ci
npm run dev
```

Open the address printed by Vite, usually [localhost:5173](http://localhost:5173).

Run `npm run check` to check types and `npm run build` to create a production build.

## Content

Edit [portfolio.ts](src/lib/data/portfolio.ts) to update projects, work experience
and education. The page text lives in `src/routes/` and the CV is at `static/resume.pdf`.

## Contact form

EmailJS is optional for local development. To test the form, add your own
values to a local `.env` file.

```dotenv
PUBLIC_EMAILJS_SERVICE_ID=your_service_id
PUBLIC_EMAILJS_TEMPLATE_ID=your_template_id
PUBLIC_EMAILJS_PUBLIC_KEY=your_public_key
```

Restart the development server and check the recipient in the
[contact page](src/routes/contact/+page.svelte) and your EmailJS template
before sending a test message.

## Deployment

Vercel deploys the site when changes are pushed to `main`.
