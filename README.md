<div align="center">

<img src="public/logo-full.svg" alt="Alap" width="300" />

# Alap — Talk to a stranger. Leave no trace.

**Anonymous stranger chat for the whole world.** No account, no history —
pick a country, tap start, talk for 15 minutes. When the chat ends,
every message deletes itself.

[![License: MIT](https://img.shields.io/badge/License-MIT-00a86b.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-00b8a9.svg)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-00a86b.svg)](https://vite.dev)
[![Made by AN DEV BD](https://img.shields.io/badge/Made%20by-AN%20DEV%20BD-067a52.svg)](https://andevbd.com)

**[🌐 Live demo](#)** · **[💚 Donate](https://andevbd.com/donate)** · **[🛠️ AN DEV BD](https://andevbd.com)**

> 🚀 The live Cloudflare demo link will be added here soon.

</div>

---

## ✨ Features

| | |
|---|---|
| 🕵️ **Truly anonymous** | No sign-up, no name, no profile. You are just a stranger. |
| 🗑️ **Self-deleting chats** | Messages are erased the moment a chat ends. Nothing is stored. |
| 🌍 **Country matching** | Chat worldwide, or pick one country and meet only people from there. |
| ⏱️ **15-minute limit** | Every chat ends after 15 minutes — short, honest, no getting stuck. |
| 🚫 **Numbers & links blocked** | Phone numbers and links are stopped automatically for safety. |
| 💬 **Rich chat** | Typing indicator, seen ticks, reply/quote, custom reactions, report & next. |
| 🎨 **Beautiful UI** | Light/dark theme, animations, sounds, fully responsive. |
| 🔒 **No online counter** | We never show how many people are online. Privacy first. |

## 🚀 Install it yourself

Alap runs **anywhere** — pick your favourite:

### 1️⃣ cPanel shared hosting (easiest, no Node.js needed)

1. Download this repository as a ZIP (**Code → Download ZIP**) and unzip it.
2. In cPanel **File Manager**, open `public_html` (or your subdomain folder).
3. Upload **everything inside the `dist/` folder** plus these two items from the `cpanel/` folder:
   - `cpanel/api/` → upload as `api/`
   - `cpanel/.htaccess` → upload as `.htaccess`
4. Make sure the folder is writable by PHP (755 is fine) — Alap creates an
   `alap-data/` folder by itself and blocks it from the web.
5. Open your domain. Done! 🎉 PHP 7.4+ is all you need.

### 2️⃣ Cloudflare Workers (free, from GitHub — recommended)

1. Fork/clone this repo to your GitHub.
2. Cloudflare Dashboard → **Workers & Pages → Create → Workers → Import a repository** and pick this repo.
3. Build command: `npm run build` · Deploy command: `npx wrangler deploy`
4. Deploy. `wrangler.toml` does the rest — the site is served as static
   assets and `/api/chat` runs in a **Durable Object** (in-memory only,
   no KV, no database, nothing saved).
5. Add your domain under the Worker's **Settings → Domains & Routes**.

### 3️⃣ Vercel (free)

1. Import this repo into Vercel (Vite is auto-detected).
2. Add **Storage → Upstash Redis** (free) — it sets the env vars automatically.
3. Deploy.

### 4️⃣ Localhost / Termux / VPS

```bash
git clone https://github.com/andevbd/alap.git
cd alap
node server/local.js        # dist/ is included, no install needed
# open http://localhost:3000  (LAN address is printed too)
```

## 🧑‍💻 Develop / modify

The source is plain **JavaScript** — React + Vite on the front, one small
chat engine shared by every host:

```
src/            React frontend (App.jsx, styles.css, icons.jsx, countries.js, sounds.js)
server/         Chat engine + storage (memory / Upstash Redis)
api/chat.js     Vercel serverless endpoint
worker/         Cloudflare Worker + Durable Object (in-memory chat state)
cpanel/         PHP engine + .htaccess for shared hosting
public/         Logo & favicon
dist/           Ready-built site (for cPanel / no-build installs)
```

```bash
npm install
npm run dev      # develop with hot reload
npm run build    # production build → dist/ (minified, hashed assets)
```

> After modifying, run `npm run build` again and re-upload `dist/`
> (or just push to GitHub — Cloudflare/Vercel rebuild automatically).

## 🔐 How privacy works

- There are **no accounts** and **no database of users**.
- A chat lives only in temporary storage with a short TTL.
- Pressing **Next**, **Report**, leaving, or hitting the **15-minute** limit
  deletes the messages immediately.
- Phone numbers and links are blocked so nobody can pull you off-site.

## 💚 Support the project

Alap is free and open source. If it helped you, consider supporting
**AN DEV BD** so we can keep building free tools:

**[👉 Donate at andevbd.com/donate](https://andevbd.com/donate)**

## 📄 License

[MIT](LICENSE) — free to use, modify and host. A credit to
[AN DEV BD](https://andevbd.com) is appreciated.

---

<div align="center">
Made with 💚 by <a href="https://andevbd.com"><b>AN DEV BD</b></a>
</div>
