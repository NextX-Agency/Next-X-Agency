# NextX design

## Direction

NextX is a creative agency in Paramaribo. The site says four things, in this order: graphic design and branding, marketing and social media, web design and development, custom software. Design and marketing lead: the homepage opens with the campaign work and a dedicated design and marketing band, so the studio never reads as a web shop only. Real, live projects carry the proof; experiments are kept visibly separate.

The cleaned vector mark is in `public/logo-agency-white-v2.svg` and `public/logo-agency-black-v2.svg`. The favicon and app icons (`public/favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon-v3.png`, `icon-192.png`, `icon-512.png`) are a rounded X whose orange stroke crosses over the paper stroke. The NextX dashboard uses the same mark on orange, so the two tabs are told apart at a glance.

The visual language is near-black, warm paper and logo orange (`#ED5F0F`), oversized Archivo, the logo's circuit traces, and large views of real work in CSS device frames. Structure comes from colour blocks, scale and imagery: no hairline rules between items, no numbered indexes, no mono kicker above every heading. Say it in a headline and one short line; if a section needs a paragraph, it probably needs an image instead. Orange is an accent: one primary button per view, the full stop of a headline, one tile.

Shapes are soft rather than blocky: pill buttons and chips, and 18–28px corners on tiles, cards, frames and price blocks (`--r-sm`, `--r-md`, `--r-lg`, `--r-pill`). Full-width project stages stay square-edged colour fields. On paper, small orange text uses `--accent-text` to meet AA contrast.

The homepage hero keeps the interactive globe centred on Paramaribo. The headline is "Design, marketing and websites."; the line under it names all four specialties. The headline and calls to action remain readable without JavaScript; the globe draws once under reduced motion.

Recurring pieces: `ProjectShowcase` (a full-width stage in the project's own `tone` colour; design work shows a `PosterFan` of its posts instead of device frames, lit from below by the tone's `glow`), `ProjectMini` (the same as a small tile), `SpecialtyTiles` (Design, Websites, Software, each illustrated with real work), `ConceptBrowser` (concepts filtered by category, used on the homepage and `/examples`), `ConceptStrip` (all concept demos in one moving, pausable strip, on `/portfolio`) `PosterStrip` (the posts of published design work in one moving strip, on `/services`), `CampaignBoard` (a design project's pieces grouped into a poster wall and spreads, with one shared lightbox) and price tiles on `/services` (`<details>` blocks: name and price up front, inclusions one tap away).

## Content hierarchy

- `src/content/disciplines.ts` holds the four core specialties (`core: true`: design, marketing, websites, software) and the supporting discipline (photography and media). Only the core four appear in the hero, homepage, footer and at the top of `/services`. Supporting disciplines are listed once on `/services` as "Also available" and remain selectable in the contact form.
- `/services` follows the specialties: graphic design (fixed prices, event campaigns and identity on quote), marketing (social media management, campaigns, ad creatives and content, all on request), web (subscription or one-time project, with the full price list), software (what we build, how a project runs, quoted per project), then supporting and additional services. `src/content/services.ts` is the single source for prices and inclusions, and the contact form uses the same catalogue.
- `src/content/software.ts` describes custom software and points to behaviour that can be checked in live projects. Add a line there only when the behaviour is visible on the live site.
- Do not invent outcomes, clients, testimonials, team members or statistics. NextX is the single point of contact and may bring in a specialist for a project.

## Work and Concept Lab

"Work" (`/portfolio`) shows real projects only: client work and NextX's own products, each live and linked. Each project needs a `tagline` (a few words) and a `tone` (background, text colour and whether it is dark) taken from the project's own brand. Projects marked `featured` lead the homepage.

The Concept Lab (`/examples`) holds interactive prototypes for fictional businesses, grouped in `src/content/examples.ts` by category: E-commerce, Websites, SaaS & dashboards, Branding & UX. Each concept has an "I want this" action, on its card and as "I want a website like this" in the bar above the demo, that opens WhatsApp with the concept named and linked, so a visitor goes from "I want it to look like this" to a conversation in one tap. Every preview carries the label "Fictional brand" and the section copy states that these are not clients. Concepts never appear inside "Work", and concept imagery is not used to illustrate services; the specialties are illustrated with real work: posts from the first published design project (the NextX identity sheet when there is none) and screenshots of live projects.

Design projects (`discipline: 'branding-design'`) carry a `fan` (three to five portrait posts, centre piece in the middle), `sets` (the work grouped as `posters` or `spread`) and an optional `palette` sampled from the work. The first one is Back to 2K16, an event campaign for AFTR Events × Zsa Zsa Zsu. They are client work, so they need no live URL, but every piece must be approved for publication.

## Motion and performance

Static content renders first. Motion is limited to one entrance (`Reveal`: a short rise and fade), the hero sequence, device frames and tiles that shift on hover, a slight scroll parallax between browser and phone on project stages (`Parallax`), the concept strip, the animated category filter and card lift, gently floating mockups in the subscriptions band, a back-to-top button with a scroll-progress ring, and the circuit traces behind the software statement. All of it has a reduced-motion fallback. Keep images responsive, supply meaningful alt text where images carry information, and avoid loading off-screen media eagerly.

## Language

The site is English: copy, metadata, emails, form messages and the concept demos (`<html lang="en">`). Prices stay in USD with `from` for starting prices. Old Dutch links keep working: `/examples/grotere-webshop` redirects to `/examples/larger-webshop`, `?dienst=` is still read next to `?service=`, and the Dutch service names live on as aliases in `src/content/services.ts`.
