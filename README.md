# Rishabh Mishra — Portfolio

A live, distinctive portfolio site for Rishabh Mishra, Electronics & Communication Engineering student at IIIT Una.

**Design concept:** "Signal & Board" — a dark solder-mask aesthetic with copper traces, phosphor-cyan signal colors, and a live interactive oscilloscope canvas signature. Not the default green-on-black.

## Structure

- **Hero** — Live oscilloscope waveform (responds to pointer), animated stat counters
- **About** — Intro, approach, snapshot card
- **Education** — Timeline with CGPA/percentage
- **Experience** — Hack The Hills, Drone Bootcamp, volunteer role
- **Projects** — Smart Car Automation, Water Hardness Detection, PolluTrack
- **Skills** — 6 groups: programming, hardware/tools, libraries, dev tools, ECE subjects, math coursework
- **Achievements** — LeetCode 100+ solved
- **Contact** — Form (opens mailto), direct links with copy-to-clipboard

## Tech

- Vanilla HTML/CSS/JS — zero dependencies
- Responsive down to 320px
- Canvas oscilloscope with composite waveforms (copper + signal)
- Scroll-triggered reveals via IntersectionObserver
- Accessible: skip link, focus-visible, ARIA labels, reduced-motion support
- Fonts: Sora (display), Inter (body), JetBrains Mono (mono)

## Run locally

```bash
# Option 1: Python
python -m http.server 5500

# Option 2: Any static server
npx serve .
```

Open `http://localhost:5500` (or your server's port).

## Deploy

Upload `index.html`, `styles.css`, `script.js`, and `resume.pdf` to any static host:

- **Netlify / Vercel:** Drag the folder into the web UI or connect via GitHub
- **GitHub Pages:** Push to a repo, enable Pages in Settings → Pages → Branch: main
- **Cloudflare Pages:** Connect repo or use direct upload

No build step required.

## Customization

**Colors** — Edit CSS custom properties at the top of `styles.css`:
- `--board`, `--board-2`, `--board-3` — backgrounds
- `--copper`, `--copper-2` — accent
- `--signal`, `--signal-2` — primary action color

**Content** — Edit `index.html` directly. The structure is semantic and commented.

**Oscilloscope** — Waveform parameters are in `script.js` under "Hero oscilloscope canvas". Adjust `amp`, `freq`, `phase` for different signals.

## License

Built for Rishabh Mishra. Feel free to use the design system and code as a reference; replace all personal content with your own.

---

**Contact:** rishabhmi309@gmail.com  
**LinkedIn:** [in/rishabh-mishra](https://www.linkedin.com/in/rishabh-mishra-661745323)  
**GitHub:** [@rishabhmi309](https://github.com/rishabhmi309)
