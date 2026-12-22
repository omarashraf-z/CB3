# Cityboys Studio

The Cityboys website: one page that works like a camera. You start over a monochrome Cairo skyline,
and every scroll takes you closer: into one building and its windows (who we are), up the wall to
the boys' five lit rooms and into each one, through the last boy's window into the work, and back out
to the city to get in touch. A night-mode switch in the header turns the city to night and the moon
rises over it.

## Run it

```bash
npm install
npm run dev
```

## Where things live

| What | Where |
| --- | --- |
| All the text (city, about, who we are, the boys, work titles, contact, email and socials) | `src/content/site.json` |
| The boys: job, name, one-liner, image, room | `src/content/characters.json` |
| The work: the campaigns (title, line, blurb, tags, cover, all photos, credits) | `src/content/projects.json` |
| Character images (drop in PNGs; the build makes small WebP copies) | `public/characters/` |
| Campaign photos (JPG/PNG; the build makes WebP copies; empty `cover` = a grey placeholder) | `public/projects/` |
| Colours (day and night), fonts, sizes | `src/styles/tokens.css` |
| The Cairo skyline (layers, buildings, mosques, Cairo Tower, the Citadel) | `src/city/skyline.ts` |
| Night mode and the moon | `src/theme/theme.ts`, `src/city/skyline.css` |
| What's in each boy's room | `src/art/rooms.ts` |
| Placeholder covers | `src/art/covers.ts` |
| Logos from the brand book (never redrawn) | `src/brand/marks.ts` |
| The scene list (order, scroll length, stops) | `src/scenes/index.tsx` |
| One folder per scene | `src/scenes/01-city/` … `05-contact/` |
| The camera (scroll timeline, one scroll = one stop, the snapping strip) | `src/camera/` |

## How it moves

One sticky stage holds the five scenes. A single GSAP timeline, driven by ScrollTrigger, plays as
the page scrolls; each scene adds its own camera moves through `useSceneTimeline` and lists its stops.

- **The camera follows the scroll.** Scroll a little and it moves a little; when the scrolling stops,
  it settles on the nearest stop, leaning the way you were going (a small push, even one wheel
  click, carries on to the next stop). It never rests halfway through a move.
- **On touch screens** the page follows the finger; a flick keeps it gliding, then it settles.
- **Arrow keys, Page Up/Down, Space and the header buttons** jump one stop (or straight to a
  scene). Home / End jump to the first / last stop.
- **The work strip** scrolls the same way and settles on one campaign at a time.
- **Phones** get their own layouts (and one extra stop in the studio, where the wall slides up).
- **Reduced motion:** if the visitor's device asks for less motion, the scenes are plain sections one
  under the other, with nothing zooming.
- **Night mode** is remembered on the visitor's device.

## The work

The campaigns come from the gigs section of cityyboys.com. Each is one entry in
`src/content/projects.json`. Clicking a campaign (or "See the campaign") opens it: every photo, and
the full credits, one line per role, where each `@handle` links to its Instagram. To add a campaign,
drop its photos into `public/projects/` and add an entry.

## The contact form

"Hit up the boys" opens a form (name, phone, message). Send opens Gmail with the email written and
addressed to `contact.email` in `site.json`; the site itself stores nothing.

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).
Every pull request gets its own preview link, posted as a comment (`.github/workflows/preview.yml`).
