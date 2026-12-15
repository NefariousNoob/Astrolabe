# Astrolabe

A local-first quiz practice platform written in plain HTML, CSS and JavaScript. There's no build step, no framework, no dependencies and no account. Everything is stored in your browser's `localStorage`.

## Running it

- **Simplest:** open `index.html` in a browser.
- **With a local server** (this lets "Load sample quizzes" read the `quizzes/` folder automatically): serve this folder with any static server, for example `python -m http.server`, then visit `http://localhost:8000`.

When you open the file directly, the browser won't let Astrolabe read the sample files on its own. Use **Import** and pick the files in `quizzes/` instead.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell: sidebar and bottom navigation, main area, toast region |
| `style.css` | Layout, components, six themes (CSS variables) and responsive rules |
| `app.js` | Storage, validation, importer, studio, quiz engine, results, analytics, settings |
| `quiz-schema.json` | JSON Schema for the quiz format, with an example |
| `quizzes/` | Sample quizzes: chemistry (review mode), geography (timed), Spanish (score held until revealed) |

## Quiz format

The in-app **Docs** page (`#/docs`) is the full guide. It covers every field and setting with copyable examples, troubleshooting, and a prompt builder for writing quizzes with an AI assistant. AI replies can be pasted straight into **Import → Or paste JSON text**. A summary follows.

One JSON file holds one quiz. `title` and `questions` are required. Each question needs a unique `id`, a `type` and `question` text. The four types are:

- `single_choice`: `options` plus `correctAnswers` with exactly one option id
- `multiple_select`: `options` plus `correctAnswers` with one or more option ids
- `true_false`: `correctAnswer` set to `true` or `false`
- `short_answer`: `acceptedAnswers` (a list) and optional `caseSensitive`

Optional per-question fields are `explanation`, `hint` and `points`. Per-quiz `settings` control review, timing, navigation, scoring, attempts, random draws and hints. `quiz-schema.json` documents every field and its default.

Exported bundles (`{"format": "astrolabe-bundle", "quizzes": [...]}`) can be imported too.

Unknown properties are reported as warnings and kept in the file. Files without `schemaVersion` are treated as version 1. The legacy type `multiple_choice` is migrated, with a warning.

## Security

Imported files are treated as untrusted. Quiz text is only ever inserted as text, never as HTML, and nothing from a file is executed.
