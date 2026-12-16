# Birthday invitation

Next.js site with an RSVP form, guest wishes and a host page at `/admin`.

## Add your own content

1. Text, date, venue and captions: `lib/party.ts`.
2. Put the original files in `media/` (git ignores this folder):
   - `media/portrait.jpg` is the main photo
   - `media/photos/01.jpg`, `02.jpg`… play in name order
   - `media/videos/01.mov`, `02.mp4`…
   - `media/music.mp3`
3. Run `pnpm media`. It needs ffmpeg. Commit `public/media`, `lib/media.json` and `app/opengraph-image.jpg`.

The `sample-*` files stop being used once a folder has real files.

## Run it

```sh
pnpm install
pnpm dev
```

RSVP, wishes and `/admin` need the variables in `.env.example`, saved in `.env.local`. Run `pnpm db:setup` once to create the tables.
