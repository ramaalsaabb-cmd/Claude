# IT 481 — Marvel Universe Study Guide (X-Men × Avengers Edition)

A single-file, interactive Arabic study guide (RTL, with LTR code) for IT 481 Web Systems and Technologies: 7 lectures (348 slides), 6 labs with official solutions, lecture↔lab links, and a Final Battle revision with 291 quiz items.

## Build

```bash
python3 build.py        # writes dist/index.html
```

Open `dist/index.html` in any browser. It works offline except for Google Fonts.

## Layout

- `src/content/*.txt` — the chapters in a small line-based format (`@S n|title|HERO` slides, `@Q` lab questions, fenced code, `| tables |`, `{{sol … }}` reveal blocks, and more; see the parser in `src/engine.js`).
- `src/quiz/*.txt` — question banks (`MCQ:`, `TF:`, `FC:`, `FILL:`, `BUG:`, `PRAC:`).
- `src/shell.html`, `src/style.css`, `src/heroes.js`, `src/engine.js` — the page shell, comic styling, original SVG hero busts, and the app engine.

Progress, quiz answers and flashcard state are saved in `localStorage`.
