# manavkarhale portfolio

Manav Karhale's portfolio site. Mechanical engineering student building
interactive learning tools and browser-first developer products.

- Live preview (unlisted, noindex until cutover): https://manav-portfolio-chi.vercel.app
- Production: https://manavdev.site (cutover pending)

Identity, projects, experience, socials and skills live in `config/`.

## Develop

```bash
npm install
npm run dev
```

## Cutover checklist

- `config/site-client.ts`: set `siteUrl` back to `https://manavdev.site`
- `next.config.ts`: remove the `X-Robots-Tag: noindex, nofollow` header
- Optional: set `GITHUB_TOKEN` (needs user-contributions read scope) to show
  the GitHub contributions section
- GA4 (G-BC3VLV30L1, consent-gated) activates automatically on manavdev.site
