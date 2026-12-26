# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## The ask page

`#/ask` answers visitors' questions about the work and opens the screen that proves each answer. Everything it knows is in `src/ask/knowledge.js`; change a fact there and both the AI and the prepared answers follow.

Without any setup it uses the prepared answers. To turn the AI on, in the Vercel project:

1. **Storage**: add Upstash for Redis from the Marketplace and connect it to the project. It adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`, which hold the counters behind the limits. The AI stays off without them, because there would be no spending cap.
2. **Settings, Environment Variables**: add `ANTHROPIC_API_KEY`, from https://platform.claude.com. Never put it in this repository or in a variable starting with `VITE_`, which would ship it to visitors.
3. Redeploy.

| Optional variable | Default | What it does |
| --- | --- | --- |
| `ASK_MONTHLY_USD` | `5` | The AI stops for the rest of the month at this spend; prepared answers take over. `0` turns it off. |
| `ASK_DAILY_LIMIT` | `20` | Questions per visitor per day |
| `ASK_MODEL` | `claude-opus-5-6` | Also accepts `claude-sonnet-5-6` or `claude-haiku-5-5`, which cost less |

The cap is counted from list prices in `api/ask.js`. Also set a monthly spend limit in the Claude Console as a second safeguard. Claude Opus 5.6 needs 30-day data retention on the API account.
