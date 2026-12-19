# Rishabh Mishra — Portfolio (full-stack)

A distinctive, database-driven portfolio for **Rishabh Mishra** — an Electronics &
Communication student at IIIT Una who builds **software** and is moving into
**machine learning**.

This is **not** a static HTML template. It's a real full-stack app:

- a **Python + FastAPI** backend with a **SQLite** database,
- a working **contact form** (saves every message, and can email you too),
- a private **admin dashboard** where you edit everything on the site without touching code,
- a hand-built **vanilla-JS** front-end with a signature *signal → neural-network* animation.

Everything a visitor sees (your bio, projects, skills, journey, stats, contact
links) is **loaded live from the database through the API**. Edit it in the admin
dashboard and the public site updates instantly — no re-deploy, no code edits.

**Live demo:** Not deployed yet. The repository includes a Render Blueprint in
[`render.yaml`](render.yaml) to create the service with a persistent SQLite disk.

![Portfolio admin dashboard](docs/images/admin-dashboard.png)

---

## Table of contents

1. [The 60-second mental model](#1--the-60-second-mental-model)
2. [How to run it (Windows, the easy way)](#2--how-to-run-it-windows-the-easy-way)
3. [First-time setup: your password & secret](#3--first-time-setup-your-password--secret)
4. [How the whole thing works](#4--how-the-whole-thing-works)
5. [Folder & file map](#5--folder--file-map)
6. [The admin dashboard — editing your site](#6--the-admin-dashboard--editing-your-site)
7. [Turning on email for the contact form](#7--turning-on-email-for-the-contact-form)
8. [Making changes in code](#8--making-changes-in-code)
9. [Managing the backend & database](#9--managing-the-backend--database)
10. [Adding ML projects later (your roadmap)](#10--adding-ml-projects-later-your-roadmap)
11. [Putting it on the internet (deploy)](#11--putting-it-on-the-internet-deploy)
12. [Troubleshooting](#12--troubleshooting)
13. [Security notes](#13--security-notes)
14. [Cheat sheet](#14--cheat-sheet)

---

## 1 · The 60-second mental model

```
        ┌─────────────────────────── ONE server (port 8000) ───────────────────────────┐
        │                                                                               │
Browser │   FastAPI (backend/app.py)                                                    │
   ──►  │     ├─ serves the website files  (frontend/index.html, styles.css, script.js) │
        │     ├─ serves the admin page      (frontend/admin.html at /admin)             │
        │     └─ answers data requests      (/api/... returns JSON)                     │
        │                    │                                                          │
        │                    ▼                                                          │
        │            SQLite database  (backend/portfolio.db)                            │
        │            tables: profile, projects, skills, experience, messages            │
        └───────────────────────────────────────────────────────────────────────────────┘
```

One Python program does **both** jobs: it hands the browser the web page **and**
answers the page's data questions. Because it's all one server on one port, there's
no CORS setup, no second service, nothing to wire together. Simple to run, simple
to deploy.

**Why a database at all?** So you can edit your portfolio from a dashboard instead
of editing code. Your projects, skills, journey and profile live in the database;
the public site reads them, and the admin dashboard writes them.

---

## 2 · How to run it (Windows, the easy way)

**Just double-click `run.bat`.**

The first time, it will:

1. create a private Python environment (`backend/venv/`),
2. install the dependencies,
3. create your settings file (`backend/.env`) from the example,
4. start the server.

Then open **http://localhost:8000** in your browser. That's your site.
The admin dashboard is at **http://localhost:8000/admin**.

To stop the server, click the terminal window and press **Ctrl + C**.
To start it again later, just double-click `run.bat` again (it's only slow the
first time).

<details>
<summary>Prefer to run it by hand in a terminal?</summary>

```bash
cd "backend"
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

</details>

> **Requirement:** Python 3.10 or newer installed and on your PATH.
> Check with `python --version`.

---

## 3 · First-time setup: your password & secret

Your settings live in **`backend/.env`** (this file is git-ignored, so your
secrets are never shared). Open it in Notepad and set two things:

```ini
# The password you'll type to log into /admin. Change it to something only you know.
ADMIN_PASSWORD=pick-a-strong-password

# A long random string that signs your login session. Generate a fresh one:
#   python -c "import secrets; print(secrets.token_hex(32))"
SECRET_KEY=paste-the-generated-string-here
```

- **`ADMIN_PASSWORD`** — what you type on the admin login screen.
- **`SECRET_KEY`** — used to sign your login token so nobody can forge it.
  Generate it with the command in the comment and paste the result.

After changing `.env`, **stop and restart the server** so it picks up the new values.

> A working `SECRET_KEY` and a starter `ADMIN_PASSWORD` were already generated for
> you during setup. **Change the password before you put the site online.**

---

## 4 · How the whole thing works

### The request lifecycle

1. You open `http://localhost:8000`. FastAPI serves `frontend/index.html`.
2. The page's `script.js` immediately calls the API:
   `GET /api/profile`, `/api/projects`, `/api/skills`, `/api/experience`.
3. FastAPI reads those from SQLite and returns **JSON**.
4. `script.js` turns that JSON into the HTML you see (project cards, skill pills,
   the timeline, your stats).
5. When a visitor submits the contact form, the page sends
   `POST /api/contact`. FastAPI **saves the message to the database** and, if
   email is configured, **emails it to you**. Either way it's stored.

### The admin side

1. You open `/admin` and type your password.
2. The browser sends it to `POST /api/admin/login`. If correct, the server returns
   a **signed token** (valid 12 hours). The dashboard stores it in your browser.
3. Every edit you make (add a project, delete a message, update your bio) is sent
   to a protected `/api/admin/...` endpoint **with that token attached**.
4. The server checks the token on every protected request. No token / wrong token /
   expired token → `401` and you're asked to log in again.

### Why these technology choices

| Choice | Why it's here |
|---|---|
| **FastAPI** | Fast, modern Python, automatic input validation, tiny amount of code. |
| **SQLite** | A whole database in a single file (`portfolio.db`). No server to install. Perfect for one person's site. |
| **SQLAlchemy** | Lets us talk to the database with Python objects instead of raw SQL. |
| **Pydantic** | Validates and shapes the data going in/out of the API (e.g. rejects a bad email). |
| **itsdangerous** | Signs the login token. Pure Python — nothing to compile on Windows. |
| **Vanilla JS** | No framework, no build step. The front-end is just three files you can read. |

---

## 5 · Folder & file map

```
my portfolio/
├─ run.bat                  ← double-click to start everything (Windows)
├─ README.md                ← this guide
├─ .gitignore               ← keeps secrets / the database out of git
│
├─ backend/                 ← the Python server
│  ├─ app.py                ← the heart: all routes (pages + API) live here
│  ├─ database.py           ← connects to the SQLite file
│  ├─ models.py             ← the database tables (Profile, Project, Skill, …)
│  ├─ schemas.py            ← the shapes of API input/output (validation)
│  ├─ auth.py               ← password check + signed login tokens
│  ├─ email_utils.py        ← sends the contact email (optional)
│  ├─ seed.py               ← fills the DB with your resume data on first run
│  ├─ requirements.txt      ← the Python packages this needs
│  ├─ .env.example          ← template for your settings
│  ├─ .env                  ← YOUR settings (created on first run, git-ignored)
│  └─ portfolio.db          ← the database file (created on first run, git-ignored)
│
└─ frontend/                ← everything the browser loads
   ├─ index.html            ← the public site's structure
   ├─ styles.css            ← the public site's design ("Signal → Intelligence")
   ├─ script.js             ← fetches data from the API and renders it
   ├─ admin.html            ← the dashboard structure (login + panels)
   ├─ admin.css             ← the dashboard design
   ├─ admin.js              ← the dashboard logic (talks to /api/admin/*)
   └─ resume.pdf            ← your downloadable résumé
```

**The one file to know:** `backend/app.py`. Every URL the site responds to is
defined there — the pages, the public API, and the protected admin API.

---

## 6 · The admin dashboard — editing your site

This is how you change your portfolio **without touching code**.

1. Go to **http://localhost:8000/admin**
2. Enter your `ADMIN_PASSWORD`.
3. Use the tabs:

| Tab | What you can do |
|---|---|
| **Messages** | Read every contact-form submission. Mark read/unread, reply (opens your email), delete. The badge shows unread count. |
| **Projects** | Add, edit, reorder, or delete projects. Set the *kind* (software / data / ml / embedded), bullets, tags, and links. |
| **Skills** | Add or remove skills grouped by category (e.g. "Data & Machine Learning"). |
| **Journey** | Add/edit/delete your education, experience, and positions (the timeline). |
| **Profile** | Edit your name, headline, bio, location, status, contact links, and the hero stats. |

**Ordering:** the "Order" field (lower = first) controls the order things appear
on the site. Give your best project `order 0`.

**It's instant.** Save in the dashboard, refresh the public site — the change is
already there, because both read from the same database.

> **Tip:** the session lasts 12 hours, then you log in again. Click **Log out**
> to end it immediately (useful on a shared computer).

---

## 7 · Turning on email for the contact form

**You don't have to.** Out of the box, every contact message is saved and visible
in the **Messages** tab. Email is an optional extra so a copy also lands in your
inbox.

To enable it (Gmail example):

1. Turn on **2-Step Verification** on your Google account.
2. Create an **App Password** (Google Account → Security → App passwords).
3. Fill these in `backend/.env`:

```ini
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=rishabhmi309@gmail.com
SMTP_PASS=the-16-char-app-password
CONTACT_TO=rishabhmi309@gmail.com
```

4. Restart the server.

Now submissions are saved **and** emailed. If anything about email fails, the
message is **still saved** — the form never breaks because of email.

---

## 8 · Making changes in code

You'll rarely need this (the dashboard covers content), but here's where things live.

### Change the look (colors, fonts, spacing)
Edit the design tokens at the top of **`frontend/styles.css`**:

```css
:root{
  --ink:      #0a0b12;   /* near-black background            */
  --signal:   #38e0d0;   /* cyan  — the "signal" accent      */
  --mind:     #a78bfa;   /* violet — the "intelligence" accent*/
  /* the cyan→violet gradient is your ECE → software → ML story */
}
```

Change these and the whole site (and dashboard) re-themes, because every component
references them.

### Change the hero animation
It's in **`frontend/script.js`** → the `heroAnimation()` function. The comment
block above it explains the concept (analog signal → sampled dots → neural
network). To change the network shape, edit one line:

```js
const layers = [4, 5, 3, 1];   // nodes per layer — try [3, 6, 6, 2]
```

### Change page text that isn't in the database
Structural text (section labels like "// 01 — about", button captions) lives in
**`frontend/index.html`**. Your *content* (bio, headline, etc.) comes from the
database — edit that in the **Profile** tab, not here.

### Change what the starter data is
**`backend/seed.py`** only runs when the database is **empty** (first launch). If
you want to reset to fresh starter content: stop the server, delete
`backend/portfolio.db`, and restart — it will re-seed. (You'll lose any edits and
messages, so only do this deliberately.)

### Add a brand-new API endpoint
Open **`backend/app.py`** and add a route. Public example:

```python
@app.get("/api/hello")
def hello():
    return {"msg": "hi"}
```

Protected (admin-only) example — just add the `ADMIN` dependency:

```python
@app.post("/api/admin/secret", dependencies=ADMIN)
def secret():
    return {"ok": True}
```

---

## 9 · Managing the backend & database

### Where your data physically is
Everything is in **`backend/portfolio.db`** — a single SQLite file. To **back up**
your whole site's content, copy that one file somewhere safe. To **move** your
site to a new computer, bring `portfolio.db` and `.env` along.

### Look inside the database
Two easy options:

- **DB Browser for SQLite** (free app) — open `portfolio.db`, click around, edit rows in a spreadsheet-like view.
- **Command line** (Python is already set up):
  ```bash
  cd backend
  venv\Scripts\activate
  python
  >>> import sqlite3
  >>> db = sqlite3.connect("portfolio.db")
  >>> for row in db.execute("SELECT name, email FROM messages"): print(row)
  ```

### Reset the database
Stop the server, delete `backend/portfolio.db`, start again. It rebuilds the tables
and re-seeds from `seed.py`.

### If you change the table structure (`models.py`)
SQLite won't auto-add new columns to an existing file. For a personal site the
simplest path is: note anything you want to keep, delete `portfolio.db`, and let it
rebuild. (For a production app you'd use migrations, but that's overkill here.)

### Update the Python packages
```bash
cd backend
venv\Scripts\activate
pip install -r requirements.txt --upgrade
```

### See what the server is doing
The terminal window running the server prints every request and any errors. That's
your first stop when something misbehaves.

---

## 10 · Adding ML projects later (your roadmap)

The whole site is **built to grow into ML** — that's the design story. When you
finish your first machine-learning project:

**The quick way (no code):**
1. Open `/admin` → **Projects** → **New project**.
2. Set **Kind** to **`ml`** (it already renders with a "Machine Learning" label).
3. Write bullets that show the ML specifics: the model, the dataset, the metric
   (accuracy / F1 / RMSE), and the outcome.
4. Tag it (`scikit-learn`, `PyTorch`, `Pandas`, …) and give it **Order 0** so it
   leads your work.

**Level up the story as you go:**
- In **Profile**, update your **headline**/**status** when you're no longer "in
  progress" (e.g. *"Software Engineer · Machine Learning"*).
- Add a skill under the **"Data & Machine Learning"** category for each new tool.
- Move a "Currently building toward" item (Deep Learning, etc.) into a real
  project as you ship it.

**If you want a dedicated ML section** (beyond a project kind): the pattern is
already in the code — add a `<section id="ml">` in `index.html`, a `loadML()`
fetcher in `script.js`, and a `/api/...` route in `app.py` mirroring how projects
work. But honestly, the `ml` project kind is enough to make the point to a recruiter.

---

## 11 · Putting it on the internet (deploy)

Because this is a Python app (not just static files), you need a host that runs
Python.

- **Render.com:** Use the included [`render.yaml`](render.yaml) Blueprint. It
  configures the app, generates a `SECRET_KEY`, prompts you to set
  `ADMIN_PASSWORD`, and mounts a persistent disk for SQLite. The `starter` plan
  and persistent disk are paid Render features; check current pricing before
  deploying. Add SMTP variables in the Render dashboard if you want contact
  form messages emailed to you — **don't** upload `.env`.
- **Railway.app** — similar; set the same start command and env vars.
- **Fly.io** — more control, still doable.

**Before you deploy:**
1. Set a **strong** `ADMIN_PASSWORD` and a fresh `SECRET_KEY` in the host's env vars.
2. Keep the database on persistent storage. The Render Blueprint mounts SQLite at
   `/var/data/portfolio.db`; without a persistent volume, contact messages and
   admin edits can disappear when the service is redeployed.
3. Push your code to GitHub first (the `.gitignore` already keeps `.env` and the
   database out).

> **Static-only hosts won't work.** GitHub Pages / Netlify / Vercel-static serve
> files but can't run your Python API, so the contact form and admin dashboard
> would be dead. Use a Python host.

---

## 12 · Troubleshooting

| Symptom | Fix |
|---|---|
| `run.bat` closes instantly | Python isn't installed / not on PATH. Install Python 3.10+ and tick "Add to PATH". |
| Browser shows "Could not reach the API" | The server isn't running. Double-click `run.bat` and keep the terminal open. |
| Site loads but sections are empty | The API calls failed — check the server terminal for a red error, and that you opened **:8000** (not a static file). |
| Can't log into admin | Password must match `ADMIN_PASSWORD` in `backend/.env`. Changed it? Restart the server. |
| "Session expired" a lot | Tokens last 12h; just log in again. If it's instant, your `SECRET_KEY` may be changing between restarts — set a fixed one in `.env`. |
| Contact form says "something went wrong" | Message was likely still saved — check the **Messages** tab. Only email delivery is optional. |
| Port 8000 already in use | Another program has it. Stop that, or run with `--port 8001` and open that instead. |
| Changed `.env` but nothing changed | You must **restart** the server after editing `.env`. |

---

## 13 · Security notes

- **`.env` and `portfolio.db` are git-ignored** — your password and data never get
  committed. Keep it that way.
- The admin login uses a **timing-safe** password check and a **signed, expiring**
  token — a decent bar for a personal site.
- Use a **real password** before going public. `change-me-now` is not a password.
- All contact-form input is **validated** (length limits, real email format) and
  **escaped** before it's ever shown, so a submitted message can't inject code.

---

## 14 · Cheat sheet

```
Start the site ............ double-click run.bat
Public site ............... http://localhost:8000
Admin dashboard ........... http://localhost:8000/admin
Stop the server ........... Ctrl + C in the terminal
Your settings ............. backend/.env   (password, secret, email)
Your data (backup this!) .. backend/portfolio.db
Edit content .............. the admin dashboard (no code)
Change colors ............. top of frontend/styles.css
All the routes ............ backend/app.py
Reset to starter data ..... delete backend/portfolio.db, restart
Generate a SECRET_KEY ..... python -c "import secrets; print(secrets.token_hex(32))"
```

---

**Built by / for:** Rishabh Mishra
**Email:** rishabhmi309@gmail.com ·
**LinkedIn:** [in/rishabh-mishra](https://www.linkedin.com/in/rishabh-mishra-661745323) ·
**GitHub:** [@rishabhmi309](https://github.com/rishabhmi309)
