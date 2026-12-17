<div align="center">

<img src="docs/banner.svg" alt="Alap" width="100%" />

# Alap — Talk to a stranger. Leave no trace.

Anonymous stranger chat for the whole world. No account, no history —
pick a country, tap start, talk as long as you like. When the chat ends,
every message deletes itself.

[![License: MIT](https://img.shields.io/badge/License-MIT-00a86b?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-18-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![PHP](https://img.shields.io/badge/PHP-7.4+-777bb4?style=for-the-badge&logo=php&logoColor=white)](https://php.net)

[![Donate](https://img.shields.io/badge/Donate-andevbd.com%2Fdonate-00a86b?style=for-the-badge&logo=heart&logoColor=white)](https://andevbd.com/donate)
[![AN DEV BD](https://img.shields.io/badge/Made_by-AN_DEV_BD-067a52?style=for-the-badge)](https://andevbd.com)

<img src="https://skillicons.dev/icons?i=react,vite,js,cloudflare,php,github" alt="Tech stack" />

**Live demo: [alap.andevbd.workers.dev](https://alap.andevbd.workers.dev)**

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/andevbd/alap)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/andevbd/alap)
[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template?template=https://github.com/andevbd/alap)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/andevbd/alap)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/andevbd/alap)

</div>

---

## Preview

<div align="center">
<img src="docs/preview.svg" alt="Alap preview" width="520" />
</div>

## Features

| Feature | Description |
|---|---|
| Truly anonymous | No sign-up, no name, no profile. You are just a stranger. |
| Self-deleting chats | Messages are erased the moment a chat ends. Nothing is stored. |
| Country matching | Chat worldwide, or pick one country and meet only people from there. |
| No time limit | Talk as long as you both want — no timer cutting you off. |
| Numbers and links blocked | Phone numbers and links are stopped automatically for safety. |
| Rich chat | Typing indicator, seen ticks, reply/quote, custom reactions, report and next. |
| Beautiful UI | Light/dark theme, animations, sounds, fully responsive. |
| No online counter | We never show how many people are online. Privacy first. |

## Install it yourself

Alap runs anywhere — pick your favourite:

### cPanel shared hosting (easiest, no Node.js needed)

You need: a domain or subdomain on cPanel, PHP 7.4 or newer
(cPanel → **Select PHP Version**), and File Manager access. That is all —
no Node.js, no database, no terminal.

**Step 1 — decide where it will live**

- Main domain (`yourdomain.com`): the folder is `public_html`.
- Subdomain (`chat.yourdomain.com`): create it first in cPanel →
  **Domains → Create a New Domain**, and note its document root folder
  (usually `public_html/chat` or a folder named after the subdomain).
  Everything below goes into **that** folder, not `public_html`.

**Step 2 — prepare the files on your computer**

1. Download this repository: green **Code** button → **Download ZIP**, then unzip.
2. Make one new empty folder, for example `alap-upload`.
3. Copy **everything inside the `dist/` folder** into `alap-upload`
   (you should see `index.html`, `assets/`, `logo.svg`, `favicon.svg`,
   `avatar-anon.svg`).
4. From the `cpanel/` folder, copy the `api/` folder and the `.htaccess`
   file into `alap-upload` too.
5. Zip the **contents** of `alap-upload` (select the files inside, not the
   folder itself) so `index.html` sits at the top of the zip.

Final structure inside your domain folder must look like this:

```
public_html/            <- or your subdomain folder
  index.html
  .htaccess
  assets/
  logo.svg
  favicon.svg
  avatar-anon.svg
  api/
    chat.php
```

**Step 3 — upload and extract**

1. cPanel → **File Manager** → open `public_html` (or the subdomain folder).
2. If an old `index.html` / `index.php` from the host is there, delete it.
3. **Upload** your zip, then right-click it → **Extract** into the same folder.
4. Delete the zip after extracting.
5. If you cannot see `.htaccess`, click **Settings** (top right of File
   Manager) and turn on **Show Hidden Files**. The `.htaccess` file must be
   there — it routes `/api/chat` to the PHP engine and handles page reloads.
6. Permissions: folders `755`, files `644` (File Manager → right-click →
   **Change Permissions**). Do not use `777`.
7. Open your domain. The site should load. Open it in a second browser or
   phone and start a chat on both — they should match each other.

On first use the site creates an `alap-data/` folder by itself for live chat
state and blocks it from the web with its own `.htaccess`. Do not delete it
while people are chatting; it cleans itself up.

**If something looks wrong**

- Blank page or old host page: you extracted into the wrong folder, or an old
  `index.php` is still there. Check the structure above.
- Page loads but matching never happens: `.htaccess` is missing, or your host
  does not allow `mod_rewrite`. Re-upload `.htaccess` and check
  `yourdomain.com/api/chat` does not return a 404 page.
- Logo/favicon missing: `logo.svg` / `favicon.svg` were not copied from `dist/`.
- Changed the name or code? Run `npm run build` on your computer and repeat
  Step 2–3 with the new `dist/`. There is no build step on the server.

**Optional: install from the cPanel Terminal instead**

Only if your host gives you Terminal (many shared hosts do not — File Manager
above is the normal way). This clones the repo and copies the ready files
into place; it does not need Node.js:

```bash
cd ~
git clone https://github.com/andevbd/alap.git alap-src
cp -r alap-src/dist/. ~/public_html/
cp -r alap-src/cpanel/api ~/public_html/api
cp alap-src/cpanel/.htaccess ~/public_html/.htaccess
```

For a subdomain, replace `~/public_html` with that subdomain's folder.
If your host **does** have Node.js (cPanel → **Setup Node.js App** or
`node -v` works in Terminal) and you want to build from source:

```bash
cd ~/alap-src
npm install
npm run build
cp -r dist/. ~/public_html/
cp -r cpanel/api ~/public_html/api
cp cpanel/.htaccess ~/public_html/.htaccess
```

### Cloudflare Workers (free, from GitHub — recommended)

1. Fork/clone this repo to your GitHub.
2. Cloudflare Dashboard → **Workers & Pages → Create → Workers → Import a repository** and pick this repo.
3. Build command: `npm run build` · Deploy command: `npx wrangler deploy`
4. Deploy. `wrangler.toml` does the rest — the site is served as static
   assets and `/api/chat` runs in a **Durable Object** (in-memory only,
   no KV, no database, nothing saved).
5. Add your domain under the Worker's **Settings → Domains & Routes**.

### Vercel (free)

1. Import this repo into Vercel (Vite is auto-detected).
2. Add **Storage → Upstash Redis** (free) — it sets the env vars automatically.
3. Deploy.

### Railway / Render / Netlify

Use the one-click deploy buttons at the top of this README, or connect
this repo manually — `railway.json`, `render.yaml`, `Procfile` and
`netlify.toml` are included, so each platform picks up the right build
and start commands by itself.

### Localhost / Termux / VPS

```bash
git clone https://github.com/andevbd/alap.git
cd alap
node server/local.js
```

Open `http://localhost:3000` — the LAN address for other phones on the
same WiFi is printed in the terminal. The built `dist/` is included,
so no install step is needed just to run it.

## Develop / modify

The source is plain **JavaScript** — React + Vite on the front, one small
chat engine shared by every host:

```
src/            React frontend (App.jsx, styles.css, icons.jsx, countries.js, sounds.js)
server/         Chat engine + storage (memory / Upstash Redis)
api/chat.js     Vercel serverless endpoint
worker/         Cloudflare Worker + Durable Object (in-memory chat state)
cpanel/         PHP engine + .htaccess for shared hosting
public/         Logo and favicon
docs/           README images
dist/           Ready-built site (for cPanel / no-build installs)
```

```bash
npm install
npm run dev      # develop with hot reload
npm run build    # production build -> dist/ (minified, hashed assets)
```

After modifying, run `npm run build` again and re-upload `dist/`
(or just push to GitHub — Cloudflare/Vercel rebuild automatically).

## How privacy works

- There are **no accounts** and **no database of users**.
- A chat lives only in temporary storage with a short TTL.
- Pressing **Next**, **Report**, or leaving (the chat stays on your screen for screenshots)
  deletes the messages immediately.
- Phone numbers and links are blocked so nobody can pull you off-site.

## Support the project

Alap is free and open source. If it helped you, consider supporting
**AN DEV BD** so we can keep building free tools:

**[Donate at andevbd.com/donate](https://andevbd.com/donate)**

## Make it yours (rename / rebrand)

Yes, you can rename it. This project is MIT licensed, so you are free to use it,
change it and run your own copy under your own name.

1. Open `src/config.js` and change `APP_NAME` and `APP_TAGLINE`.
2. Replace `public/logo.svg` and `public/favicon.svg` with your own logo.
3. Update the `<title>` and meta tags in `index.html`.
4. Run `npm run build`, then deploy again (or re-upload the `dist/` folder on cPanel).

That is all. The name on the home page, header, preloader and footer comes from
that one config file.

## License

[MIT](LICENSE) — free to use, modify and host. A credit to
[AN DEV BD](https://andevbd.com) is appreciated.

---

<div align="center">

<img src="public/logo.svg" alt="Alap" width="54" />

Made by **[AN DEV BD](https://andevbd.com)**

</div>
