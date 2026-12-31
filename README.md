# Lee Jia Jing · Portfolio

[![Visit leejiajing.com](https://img.shields.io/badge/Visit-leejiajing.com-202124?style=for-the-badge)](https://leejiajing.com/)
[Projects](https://leejiajing.com/#projects) · [Experience](https://leejiajing.com/#experience) · [Contact](https://leejiajing.com/contact)

I'm Jia Jing, an aspiring software developer. This is the source for my personal
website, where I share what I've built, the decisions behind each project and
what I've learnt along the way.

![SvelteKit 2](https://img.shields.io/badge/SvelteKit-2-FF3E00?logo=svelte&logoColor=white)
![Svelte 5](https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0E7490?logo=tailwindcss&logoColor=white)
![Vite 7](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)

## Design

I wanted someone skimming my portfolio to be able to pick a project and
understand the problem, the choices I made and the result without leaving
the homepage. Each project opens in place, and the navigation stays still
when moving between Home and Contact.

- **Typography** · The letters in my name respond individually to pointer movement.
- **Experience** · Work and education share a tabbed timeline.
- **Themes** · The site follows the system colour scheme and remembers a manual selection.
- **Motion** · The layout adapts to smaller screens and respects reduced-motion preferences.
- **Contact** · The form validates entries and reports whether [EmailJS](https://www.emailjs.com/) sent the message.

## Run locally

Use **Node.js 20.19+ on the 20.x line, or 22.12 and above**, with npm.

```sh
git clone https://github.com/wckipedia/leejiajing.com.git
cd leejiajing.com
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173).
You can explore the site without configuring email delivery.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run check` | Check Svelte components and TypeScript |
| `npm run build` | Create a production build |
| `npm run preview` | Serve the production build locally |

## Editing the site

| File or directory | What to edit |
| --- | --- |
| [Portfolio data](src/lib/data/portfolio.ts) | Projects, work history and education |
| [Homepage](src/routes/+page.svelte) | Introduction, social links and the “How I work” section |
| [Contact page](src/routes/contact/+page.svelte) | Form fields, validation and EmailJS delivery |
| [Shared layout](src/routes/+layout.svelte) | Header, footer and navigation shared across pages |
| [Components](src/lib/components/) | Animated name, project accordion, timeline and navigation |
| [Global styles](src/app.css) | Typography, colours, responsive layouts and transitions |
| [Route transitions](src/lib/routeTransition.ts) | How Home and Contact transition between views |
| [Static assets](static/) | Images, fonts and the downloadable CV at `static/resume.pdf` |

The older `/projects` and `/about` URLs redirect to `/#projects` and `/#about`.

## Contact form

To test delivery, create an EmailJS service and template for your own inbox.
The form sends `{{name}}`, `{{title}}`, `{{email}}`, `{{message}}` and `{{to_email}}`.
Check the template's recipient and the `recipientEmail` value in the contact
page before sending a test message.

Create a local `.env` file with your own values. The checked-in `.env.example`
already contains project-specific values.

```dotenv
PUBLIC_EMAILJS_SERVICE_ID=your_service_id
PUBLIC_EMAILJS_TEMPLATE_ID=your_template_id
PUBLIC_EMAILJS_PUBLIC_KEY=your_public_key
```

Restart the development server after editing `.env`. SvelteKit exposes
`PUBLIC_` variables to the browser, so keep private keys out of these fields.

## Deployment

[Vercel](https://vercel.com/) hosts [leejiajing.com](https://leejiajing.com/).
Pushes to `main` trigger production deployments through the connected GitHub
repository. SvelteKit uses `@sveltejs/adapter-auto` to select the deployment
adapter. Configure the three EmailJS variables in Vercel for the contact form.
