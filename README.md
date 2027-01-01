# NextX Agency

Creative agency in Paramaribo: graphic design, marketing, websites and software. Next.js App Router, React, Tailwind CSS, Motion and COBE. The original NextX identity, contact endpoint, package prices and standalone demos remain in use.

```bash
pnpm install
pnpm dev
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```

Playwright needs Chromium: `pnpm exec playwright install chromium`. Set `TEST_BASE_URL` to test an already running production build. Set `SCREENSHOT_DIR` to save desktop and mobile screenshots outside the default ignored test directory.

## Content

| Content                                      | Source                       |
| -------------------------------------------- | ---------------------------- |
| Contact details and navigation               | `src/content/site.ts`        |
| Four specialties and supporting disciplines  | `src/content/disciplines.ts` |
| Kinds of custom software                     | `src/content/software.ts`    |
| Services, package prices and enquiry options | `src/content/services.ts`    |
| Portfolio catalogue                          | `src/content/projects.ts`    |
| Clearly fictional example sites              | `src/content/examples.ts`    |
| Questions and answers on `/services`         | `src/content/questions.ts`   |
| Price calculator choices and totals          | `src/content/price-builder.ts` |
| "Ask the paper" problems and answers         | `src/content/advice.ts`      |
| Shared visual system                         | `src/app/globals.css`        |
| Blog posts                                   | Directus, cms.nextxagency.com |

The social image is a static JPEG, `public/social/nextx-share-v11.jpg` (1200×630), showing the NextX site itself; it is made in NextX Studio (`posters/nextx/2026-12-19-a3-wall-poster/share-cover/`). Bump the file name when it changes so WhatsApp and Facebook fetch the new one.

Pages under `src/app/(site)` share the header and footer. The Concept Lab demos under `src/app/examples` each have their own design and one thing to do (dye a dress, build a house by scrolling, break a website and put it back). They share only `_components` (the closing price block, dialogs, `useStored`) and `demo.css`; the closing block reads its price from `services.ts` and points at each part of the package through `seen` in `examples.ts`. Card pictures are 1280×800 captures in `public/demo-previews`; give a new capture a new file name. Design decisions are in [DESIGN.md](DESIGN.md).

## Blog

Posts are written in Directus at `cms.nextxagency.com` (NextX VPS, `/opt/nextx-cms`) and read by `src/lib/blog.ts`. A post appears on `/blog` and in the sitemap when its status is Published and its date has passed; changes show within about five minutes. The topic picks the colour of the article and the service it links to. The language decides where it appears: English on `/blog`, Dutch on `/nl/blog`. Fill in "Translation of" on the Dutch post and the two articles link to each other, for readers and for Google (hreflang).

`CMS_TOKEN` is the website's read-only key. Set it in `.env.local` and in Vercel, and never commit it. Without it the blog shows its empty state. If the CMS is down, visitors keep the last good page, and a build continues without posts. Post HTML is cleaned in `renderBody`: only the tags styled by `.nx-prose` get through, and only pictures from the CMS.

## Add a portfolio project

1. Put authorized, optimized images in `public/work/`, named `<project-slug>-<view>.jpg`. For a website, capture the live site at 1600×1000 (cover and gallery) and 430×932 (phone); a 1.5× or 2× capture keeps the device mockups sharp. Supply actual dimensions, descriptive English alt text, and optional captions or credits. Do not bake device frames into images: the browser and phone frames are drawn in CSS.
2. Add a `Project` entry to `projectCatalog` in `src/content/projects.ts`. Begin with `status: 'draft'`. Supply slug, index, name, type, tagline, tone, discipline, presentation, origin, actual contribution, summary, intro and cover. Choose `origin: 'client'` or `'studio'` accurately. Never invent work, results or testimonials.
3. Choose a discipline: `branding-design`, `web`, `software`, `photography-media` or `marketing`. Choose a presentation: `website`, `software`, `photography`, `branding`, `marketing` or `video`.
4. Add only relevant facts. Client, year, website URL/host, technology stack, features, gallery and mobile screenshot are optional. Photography uses a responsive photo album; other galleries retain image proportions. Video accepts a source, poster, title and optional WebVTT captions; it uses native controls without autoplay. Optional `seo.title` and `seo.description` override detail-page metadata.
5. Review the real media, factual copy and mobile layout, then set `published`. Published projects automatically appear on `/portfolio`, their detail route, next-project navigation and the sitemap. Add `featured: true` to show a project large on the homepage (keep it to two or three). Drafts are excluded and return 404. Discipline filters appear only when at least two published disciplines have work.

Every published project in the catalogue is real work.

For a graphic design project, export feed posts at 1280×1600 (4:5) and mockups at up to 2000px wide. Add a `fan` of three to five posts for the stage, group the work in `sets` (`posters` for a wall of posts, `spread` for one large piece beside its line with any extra pieces in a row below) and, optionally, a `palette` sampled from the work. No device frames are drawn for design work. When a live site changes, re-capture its screenshots and re-check the listed features. Future photography, branding or marketing work needs real approved assets; the public site contains no placeholder cases.

## Contact and verification

The form posts to `/api/contact` and sends through Resend to hello@nextxagency.com, where the NextX dashboard picks it up (see `docs/CONTACT_FLOW.md`). It uses the `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and `CONTACT_TO_EMAIL` environment variables. Preserve deployment values. Unit tests cover validation, SDK errors and publication rules. Browser tests cover the principal routes at 320, 375, 390, 430, 768, 1024 and 1440px, image loading, overflow, automated accessibility, keyboard navigation, reduced motion, gallery focus and mocked form success/failure. Browser tests do not send email. Actual delivery depends on production Resend configuration.
