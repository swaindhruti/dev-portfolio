# dhrutinandan.space

My portfolio, built with Next.js 16 (App Router) and plain CSS. The motion is one shared animation loop drawing on canvas; no animation library.

## Editing content

| What | Where |
| --- | --- |
| Projects, and the five on the landing page laptop | `data/projects.ts` |
| Jobs, tools and campus roles | `data/jobs.ts` |
| Blog posts | `data/posts.ts` |
| Email, social links and the agency | `data/links.ts` |
| Name, description and domain | `data/site.ts` |

Project pictures live on ImageKit. Give a changed picture a new file name, so nobody sees the old copy.

## Link preview and search

- `public/og.jpg` (1200x630) is the card shown when a link is shared. When it changes, raise `?v=` in `lib/og.tsx`.
- Titles, descriptions and canonical addresses come from `pageMeta` in `lib/seo.ts`.
- Set `NEXT_PUBLIC_SITE_URL` if the site is not served from `https://www.dhrutinandan.space`.
- Set `GOOGLE_SITE_VERIFICATION` to verify the site in Google Search Console, then submit `/sitemap.xml` there.

## Develop

```bash
npm install
npm run dev
```
