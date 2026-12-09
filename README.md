# The Big Sister Foundation website

Live at https://thebigsisfoundation.com — hosted on Vercel, deployed automatically from `main`.

- `index.html`, `styles.css` — the page
- `main.js` — motion (GSAP + ScrollTrigger + Lenis, in `assets/vendor`)
- `api/subscribe.js` — newsletter sign-ups, saved to Upstash Redis (hash `newsletter:subscribers`)
- `assets/img` — photos

Subscribers are viewable in the Upstash console (Vercel → Storage → upstash-kv-aquamarine-yacht → Open in Upstash → Data Browser → `newsletter:subscribers`).
