# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

A static, vanilla-JS quiz game (Korean-language UI) — "지식 퀴즈 챌린지" (Knowledge Quiz Challenge). 40 multiple-choice questions across 4 categories (한국사/Korean history, 과학/science, 세계사/world history, 상식/general knowledge), 10 questions each. No framework, no build step, no package manager — just three files loaded directly by `index.html`.

## Running the app

There is no build/lint/test tooling. Open `index.html` directly in a browser, or serve the directory with any static file server, e.g.:

```
npx serve .
```

## Architecture

- `index.html` — the three screens (`#start-screen`, `#quiz-screen`, `#result-screen`) as sibling `<section class="screen">` elements. Only one has the `active` class at a time; `showScreen(name)` in `app.js` toggles it.
- `questions.js` — defines the global `QUESTIONS` array (loaded before `app.js` via a plain `<script>` tag, no modules/bundler). Each entry: `{ id, category, difficulty, question, options[4], correctAnswer (index), explanation }`.
- `app.js` — all game logic, in a single `state` object + a `screens`/`el` DOM-reference cache populated at load time. Flow: `initGame()` shuffles `QUESTIONS` into `state.questions` (the play order is fixed once shuffled) → `loadQuestion()` renders the current question and re-shuffles just that question's options into `state.currentOptions` → `handleAnswer()` locks in the choice, scores it (+10 per correct answer), and reveals correct/incorrect styling on every option → `nextQuestion()` advances or calls `endGame()`.
- `style.css` — plain CSS with custom properties in `:root` for the color palette; screens are cards centered on a gradient background.

There is no persistence, routing, or external dependency — all state lives in memory and resets on reload.

## The `pros/` folder

`pros/*.pro.md` are Korean-language planning documents (not app code, not consumed at runtime):
- `1.pro.md` — Stage 1 (MVP) spec: the core quiz loop currently implemented in `app.js`/`index.html`/`questions.js`.
- `2.pro.md` — Stage 2 spec (not yet implemented): time/streak/no-hint scoring bonuses, game modes (full/category/speed), hints, pause, per-question timer, per-category result breakdown.
- `3.pro.md` — Stage 3 spec (not yet implemented): `localStorage`-backed history and leaderboards, stats/progress dashboard, dark mode, expanded question pool, sound, share-to-clipboard.
- `4.pro.md` — a cross-check checklist for writing new quiz questions: single unambiguous answer, superlatives need an explicit basis, time-sensitive facts need a stated point in time, claims should be cross-verified against 2+ sources.

When extending this game, check `pros/2.pro.md` and `pros/3.pro.md` first — they describe the intended next stages and existing naming for structures like `ScoreManager`, `gameModes`, and `LocalDataManager` that aren't in the code yet. When adding or editing questions in `questions.js`, follow the checklist in `pros/4.pro.md`.
