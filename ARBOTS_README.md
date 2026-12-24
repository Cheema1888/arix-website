# ARbots subsite (`/arbots`, `/arbots/team`, `/arbots/survey`)

## Copy

The private vbot repo is the source of truth. Before changing any words, read its `docs/vision.md` (framing, stage table, writing style).

- The scenes and headings describe the finished product. Every device also carries its real status: `devices` and `stages` in `app/arbots/page.tsx` follow the stage table in `vision.md`, so update them together.
- The tagline is "Care that stays when you can't." It closes the page and titles the share image.
- This repo is public. Business details and the team's names stay out of the site, this file, commits and pull requests. The team page speaks only of dedicated engineers.
- Amina's day (08:30, 09:12, 14:41) matches the times in the app screens. Change one and the other has to follow. VBot calls her Amina; only the family's own screens say Ammi.
- Each line VBot says has to make sense to a visitor who knows nothing about Amina.

## Logo

`public/arbots/logo.svg` is the ARbots logo, traced from the brand kit's dark PNG. It is the header and the footer. The lit sign in the hero is its lettering alone, without the face, because VBot sits right under it. The icons are `app/arbots/icon.png` and `apple-icon.png`, straight from the kit.

Write the name as the logo does: ARbots. The vbot repo's documents still say ARBOTS.

The V is VBot's own mark, for the product and its app. The site carries the ARbots logo.

## The 3D stage

`ArbotsStage.tsx` wraps the opening sections. Each child with `data-beat` pairs, in order, with one entry in `LOOKS` in `app/lib/arbots-scene.ts` (camera, light). Adding or removing a section means adding or removing its entry.

- `app/lib/vbot-face.ts` draws VBot's screen with the measurements from the robot's firmware (`firmware/main/main/face.c`). Keep them equal.
- `app/lib/arbots-models.ts` holds the products, built in code. One unit is VBot's width.
- The scene draws only when something changed. At rest it draws at 1.5x or finer; only while scrolling may a slow graphics chip get fewer pixels.
- The SOS button is small, centred and near the front edge of the top, as in `hardware/enclosure/enclosure.py`.

## Images made from other sources

- `public/arbots/app/*.webp`: the caregiver app prototype in the vbot repo, `prototype/caregiver-app-revamp`, opened with `?s=<screen>&dark=0&shot` and captured at 3x. They are served `unoptimized`, because the image optimizer blurs their small text.
- `public/arbots/stage-*.webp`, `vbot-evening.webp`, `hero-sign.webp` (shown without WebGL) and `public/arbots-og.jpg`: renders of the same 3D models. Rerender them when a model changes.

## Survey

`app/lib/arbots-survey.ts` holds the options for both the form and `/api/arbots/survey`. The API rejects anything not listed there.
