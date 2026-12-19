# Daksh Orbit

[Open the team directory](https://daksh-orbit.vercel.app) · [View the original team page](https://dakshdynamics.akshatcodes.me/team)

Six engineers and Dhruv, the team robot, carry paper visiting cards around an illustrated track. Swipe, drag or use the arrow keys to rotate the cards. Choose Grid to see every member in a stationary layout. Reduced motion preferences switch off automatic rotation.

**Team QR** opens a downloadable QR for [the directory](https://orbit.akshatcodes.me/). Click any card for a personal QR, a contact download and profile links. The six engineers have phone and email shortcuts. Dhruv links to [Dhruv OS](https://dhruv.akshatcodes.me/).

![Daksh Orbit team directory](public/preview.jpg)

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

The directory works with the bundled roster without credentials. Run `npm test` for roster and authorization checks, `npm run build` for type checking and the production build, and `npm run format` to format the code.

## Editing cards

Use the private admin shortcut provided to the site owner. Sign in, select a person and edit their details. Click the preview to inspect the expanded card. Portraits can use a public HTTPS URL or an uploaded JPEG, PNG or WebP. Square crops work best.

**Save changes** publishes the selected card to private Vercel Blob storage. The site reads the latest data on load and when its tab regains focus. If another tab publishes first, reload before reapplying your changes. Changes survive redeploys.

## Deployment

The production branch is `main`. Vercel builds the Vite site and serves the Node.js function in `api/cards.ts`. The imported roster and optimized images are stored in `src/team.json` and `public/team`. The API merges saved details into the bundled roster by stable ID. The public site and contact files show the phone numbers and emails saved by the editor. Their values are kept out of the source tree.

A new deployment needs a private Vercel Blob store and four server environment variables.

| Variable | Purpose |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Supplied by the connected private Blob store |
| `ADMIN_PASSWORD` | Password for the admin user |
| `EDITOR_KEY` | Random private key for the sign-in shortcut |
| `SESSION_SECRET` | Independent random key for signing session cookies |

Generate each key separately with `openssl rand -hex 32`. Keep all credentials and the private shortcut outside Git. Use a separate development store and a gitignored `.env.local` for local editor testing. The editor requires HTTPS or localhost for its secure session cookie.

The owner shortcut opens `/admin` with the editor key in the URL fragment named `key`. The site removes the fragment from the address bar before sign-in. Sessions expire after eight hours. To revoke a leaked shortcut and existing sessions, replace both keys and redeploy.
