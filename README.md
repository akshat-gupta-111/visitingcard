# Daksh Orbit

[Open the team directory](https://daksh-orbit.vercel.app) · [View the original team page](https://dakshdynamics.akshatcodes.me/team)

Six engineers and Dhruv, the team robot, carry paper visiting cards around an illustrated track. Swipe, drag or use the arrow keys to rotate the cards. Choose Grid to see every member in a stationary layout. Reduced motion preferences switch off automatic rotation.

**Team QR** opens a downloadable QR for [the directory](https://orbit.akshatcodes.me/). Click any card for a personal QR, a contact download and profile links. The six engineers have phone and email shortcuts. Dhruv links to [Dhruv OS](https://dhruv.akshatcodes.me/).

![Daksh Orbit team directory](public/preview.jpg)

**[Download team details](https://orbit.akshatcodes.me/api/team-pdf)** saves one bookmarked PDF with the current public roster. Each page includes a visiting card, biography, clickable links and a personal QR code. The PDF includes bundled portraits and uploaded photos. For external photo URLs it shows initials so the server never requests an arbitrary address.

## Run locally

Use Node.js 24 and npm. For PDF downloads, activate a Python 3.12 environment and install the renderer dependencies before starting Vite.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
npm ci
npm run dev
```

The directory works with the bundled roster without credentials. Run `npm test` for roster and authorization checks, `npm run build` for type checking and the production build, and `npm run format` to format the code.

## Editing cards

Use the private admin shortcut provided to the site owner. Sign in, select a person and edit their details. Click the preview to inspect the expanded card. Portraits can use a public HTTPS URL or an uploaded JPEG, PNG or WebP. Square crops work best.

**Save changes** publishes the selected card to private Vercel Blob storage. The site reads the latest data on load and when its tab regains focus. If another tab publishes first, reload before reapplying your changes. Changes survive redeploys.

## Deployment

The production branch is `main`. Vercel builds the Vite site and serves the Node.js function in `api/cards.ts`. The Python function in `api/team-pdf.py` reads the public directory from `https://orbit.akshatcodes.me/api/cards` for each download. Set `SITE` in that module if you move the directory to a different domain. Vite development uses the same local roster as the screen. The imported roster and optimized images are stored in `src/team.json` and `public/team`. The API merges saved details into the bundled roster by stable ID. The public site and contact files show the phone numbers and emails saved by the editor. Their values are kept out of the source tree.

A new deployment needs a private Vercel Blob store and four server environment variables.

| Variable | Purpose |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Supplied by the connected private Blob store |
| `ADMIN_PASSWORD` | Password for the admin user |
| `EDITOR_KEY` | Random private key for the sign-in shortcut |
| `SESSION_SECRET` | Independent random key for signing session cookies |

Generate each key separately with `openssl rand -hex 32`. Keep all credentials and the private shortcut outside Git. Use a separate development store and a gitignored `.env.local` for local editor testing. The editor requires HTTPS or localhost for its secure session cookie.

The owner shortcut opens `/admin` with the editor key in the URL fragment named `key`. The site removes the fragment from the address bar before sign-in. Sessions expire after eight hours. To revoke a leaked shortcut and existing sessions, replace both keys and redeploy.
