# AI Usage Log

**Tool:** Claude Code (Anthropic) — Claude Sonnet 4.6, via the Claude desktop app / VS Code extension.

> The task requires the **exact prompt** and **full response** for each interaction. The prompts below are exact. For the full Claude responses, copy them from your conversation history and paste them in place of each `[paste full response here]` block. The "How I used it" sections describe what I adopted, changed, or wrote myself.

---

## 1. Planning the task

**Prompt (exact):**

> I have a job that I can get accepted to but they told me a task for me to do, can you help me map out the task, and what I should do first?
> _(followed by the full pre-task brief pasted in)_

**Response:** [paste full response here]

**Summary of response:** Broke the brief into four workstreams — backend API, frontend SPA, tests, and documentation. Recommended starting the AI usage log immediately (before writing any code, so every AI interaction is captured from the start). Proposed a layered Express architecture: Routes → Controller → Service → Repository, with the repository being the only layer that knows about the database, so SQLite can be swapped for Postgres without touching business logic. Suggested a rough 5-step build order: schema + repository first, then service + priority score, then API routes, then frontend store, then UI components.

**How I used it:** Adopted the layered architecture and the build order. I started the AI log right away as recommended. The specific layer names and the idea of injecting the database via `createApp({ db })` for testability came from this planning response.

---

## 2. Scaffolding the repository

**Prompt (exact):**

> Pinia? Isnt the frontend Vue.js? Also, I want you to scaffold the repo real quick.

**Response:** [paste full response here]

**Summary of response:** Clarified that Pinia is Vue's official state-management library — it works alongside Vue 3, not instead of it. Then scaffolded the entire project: Express backend with the layered architecture (routes, controller, service, repository), Zod validation, SQLite schema with status constraints and indexes, priority score formula (urgency 70% + volume 30%), status transition rules (Pending ⇄ In Progress → Completed, Completed is terminal), Vue 3 + Pinia frontend with an orders store and an API client, Jest + Supertest API tests with in-memory SQLite for isolation, Vitest + Vue Test Utils component tests, and a README skeleton with TODO sections.

**How I used it:** Adopted the full scaffold as the foundation. Reviewed the priority score weights — the 70/30 split between urgency and volume made sense for a manufacturing context where deadline pressure matters more than size. I kept the status transition rules exactly as proposed since they match standard ERP behaviour.

---

## 3. Running the app and exploring the codebase

**Prompt (exact):**

> How do i run localhost? I want to run it and test if the html works

**Response:** [paste full response here]

**Summary of response:** Explained that both the backend (Express on port 3000) and the frontend (Vite dev server on port 5173) need to run simultaneously in two separate terminals. The Vite config proxies any `/api` request to the backend, so CORS isn't an issue in development. Provided the exact commands for each terminal.

**How I used it:** Followed the instructions to get both servers running. Confirmed the dashboard loaded correctly in the browser.

---

## 4. Understanding the codebase

**Prompt (exact):**

> Can you tell me the function of all these files? What is being used there and why is it stored there?

**Response:** [paste full response here]

**Summary of response:** Gave a file-by-file walkthrough of every file in the project — why each exists, what it does, and how it connects to the files around it. Explained the domain layer (`priority.js`, `orderStatus.js`) as pure functions with no dependencies, the repository as the only layer with SQL, and the controller as a translator between HTTP and the service, with no business logic of its own.

**How I used it:** Used this as my mental model for the codebase. It helped me understand which files I could safely change (UI components, styles) without affecting the backend, and where the business rules actually live.

---

## 5. UI/UX improvements and adding the logo

**Prompt (exact):**

> I want to add these [UI/UX improvements], and can you explain how the priority works, i need to know the logic and where it is located
> _(followed by:)_
> Add this logo as the Sudu Ai Logo, and tell me where do I add this png, and run the frontend and backend for me.

**Response:** [paste full response here]

**Summary of response:** Explained the priority score formula in detail: urgency is computed as `1 - daysLeft / 30` (capped at 0–1), volume is `quantity / 1000` (also capped). The weighted sum `0.7 * urgency + 0.3 * volume` is multiplied by 100 and rounded. Completed orders always score 0. The function is in `server/src/domain/priority.js` and is a pure function (no imports, no side effects), so a real ML model can replace it without changing anything else. Then added the UI/UX improvements: skeleton loading rows, toast notifications with Pinia store + Vue Teleport, a confirmation modal for the Complete action (irreversible), color-coded priority badges (High/Medium/Low), an empty state illustration, and responsive mobile layout where table rows become cards. For the logo, explained that placing a PNG in `client/public/` makes Vite serve it at the root URL (`/sudu-logo.png`), so `<img src="/sudu-logo.png">` just works.

**How I used it:** Adopted all the UI improvements. The skeleton loader, toast system, and confirmation modal were all added from this interaction. I decided to keep the priority weights as-is after understanding the formula — the urgency-heavy weighting matches how a manufacturing floor actually prioritises work.

---

## 6. GitHub setup and push

**Prompt (exact):**

> I have set it up on my Github, can you check it?
> _(followed by:)_
> https://github.com/DanielKhaleed/SuDu_AI_Pretask — It is public but all I see is gitattributes

**Response:** [paste full response here]

**Summary of response:** Checked the repo and confirmed it was public but only contained the auto-generated `.gitattributes` file — no code had been pushed. Ran `git init` in the project directory, `git remote add origin`, staged all 42 files, created the initial commit, and pushed. The push was initially rejected because the remote had the `.gitattributes` commit that wasn't in local history; resolved with `git pull --allow-unrelated-histories` before pushing.

**How I used it:** Followed the git commands exactly. The `--allow-unrelated-histories` flag was something I hadn't encountered before — it's needed when a GitHub repo is initialised with a default file (`.gitattributes`, `README.md`) and you later push a local project that was created separately.
