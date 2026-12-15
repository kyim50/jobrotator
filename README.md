# Job Rotator

A two-page website for **Job Rotator**: *Connecting Talent with Opportunity.*

Built as a web developer assessment. Page 1 is the company home page, and page 2 is a working job board.

## Pages

### 1. Home (`/`)
- Sticky header with smooth-scroll anchors and an accessible mobile menu (focus trap, Escape to close)
- Hero with the tagline, two calls to action and a keyword + location search that opens the job board with those filters
- "How it works" tabs for candidates and employers (keyboard arrow navigation)
- Featured roles pulled from the job data
- For Employers: services and a "Request talent" form
- About: mission and the four company values
- Contact form and a job alerts signup

### 2. Job board (`/jobs`)
- 17 sample roles across Ontario (Toronto, Ottawa, Mississauga, Hamilton, Kitchener-Waterloo, London and Remote)
- Debounced search plus category, location, type, remote-only and saved filters, and sorting by newest or highest pay
- Every view lives in the URL (`/jobs?q=nurse&location=London&id=...`), so any search or job can be shared
- Desktop: list and sticky detail panel side by side. Mobile: a full-screen sheet
- Save jobs with a bookmark (stored in `localStorage`)
- Apply modal with CV upload (PDF or DOCX, up to 5 MB), inline errors, loading and success states
- A friendly empty state

## Highlights
- **Validation on both sides.** The client and the API route handlers share the same zod schemas, so the browser and server always agree on what is valid. Every form has a hidden honeypot field for spam.
- **Accessibility.** Semantic landmarks, labelled fields, visible focus states, `aria-live` form results, native `<dialog>` modals and full keyboard support. Lighthouse accessibility scores 100.
- **Performance.** The one photo is served through `next/image` (responsive sizes, modern formats, blur placeholder). The logo and Open Graph images are SVG and code-generated. Fonts load through `next/font`.
- **Motion.** Subtle motion throughout, switched off for anyone who prefers reduced motion.
- **Original brand mark.** The rotation logo appears in the header, the favicon (`src/app/icon.svg`) and the generated Open Graph images.

## Stack
Next.js 16 (App Router, TypeScript), Tailwind CSS 4, `next/font` (Inter Tight and Inter), `next/image`, lucide-react and zod.

The design is monochrome (white, near-black and warm greys), so the photography carries the colour.

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run build && npm start
```

The form endpoints (`/api/contact`, `/api/talent-request`, `/api/apply`, `/api/subscribe`) validate input and log submissions to the server console. They do not send email.

## Deploy to Vercel
```bash
npm i -g vercel
vercel login
vercel            # preview deployment
vercel --prod     # production deployment
```

You can also push the repository to GitHub and import it at [vercel.com/new](https://vercel.com/new). No environment variables are needed.

## Project structure
```
src/
  app/            routes, layout, API route handlers, icon and Open Graph images
  components/
    ui/           Button, fields (Input, Select, Textarea, Checkbox, FileInput), Modal, Sheet
    layout/       Header, Footer, Logo
    home/         home page sections and forms
    jobs/         job board, filters, list, detail, apply modal
  assets/         photography
  data/jobs.ts    typed sample listings
  lib/            schemas, form hook, URL state, hooks, formatting
```

## Notes
The job listings and companies are invented sample data for demonstration only.

Designed and developed by Kimani McLeish.
