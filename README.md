# Student Task Manager

A web app for university students to track assignments and deadlines. It can also use AI to break a task into study steps.

**[Open the live app](https://student-task-manager-orcin-five.vercel.app)**. No account is needed.

![The dashboard with deadline counters and tasks](docs/dashboard.png)

## Features

- Add, edit, complete and delete tasks, each with a subject, due date and notes.
- See what is overdue, due today and due in the next 7 days.
- Search, filter and sort all your tasks.
- Ask AI for 3 to 6 study steps, in Arabic or English. You review and edit them before saving.
- Works on phones and computers.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **API:** one serverless function on Vercel, also served by Express when run locally
- **AI:** `openai/gpt-5-mini` through OpenRouter
- **Storage:** the browser's local storage

## How it works

1. Tasks are saved in your browser. There is no database, so they stay on that device and are lost if you clear the site's data.
2. Each deadline is compared with today's date on your device. Completed tasks never count as overdue.
3. When you ask for study steps, the app sends the task's title, subject and notes to `/api/breakdown`.
4. The server adds the secret API key, calls the AI model, checks the answer and returns up to 6 steps. The key never reaches the browser.

The API also limits how often one address can call it. The limit is kept in memory, so it is basic protection rather than a strict quota.

## Run it locally

You need Node.js 22 or newer.

```bash
git clone https://github.com/Ibr1hem/student-task-manager.git
cd student-task-manager
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000.

The AI steps need an [OpenRouter](https://openrouter.ai/keys) key in `.env`. Everything else works without one.

| Variable | Needed for | Description |
|---|---|---|
| `OPENROUTER_API_KEY` | AI study steps | Your OpenRouter key |
| `APP_URL` | Nothing, optional | The address where the app is hosted |

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app and API for development |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the types |
| `npm run build` | Builds the frontend |
| `npm start` | Serves the built app |

## Project structure

```
api/breakdown.ts     AI study steps: input checks, rate limit, model call
server.ts            Express server for running locally
src/App.tsx          App state and actions
src/components/      Dashboard, task list, cards and forms
src/services/        Storage, deadline rules and sorting
tests/               Tests for the deadline rules and the API
```
