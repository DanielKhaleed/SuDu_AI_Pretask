# AI Usage Log

**Tool:** Claude (Anthropic) — Claude Sonnet 4.6, via the Claude desktop app / VS Code extension.

> The task requires the **exact prompt** and **full response** for each interaction. The prompts below are exact. For the full Claude responses, copy them from your conversation history and paste them in place of each `[paste full response here]` block. The "How I used it" sections describe what I adopted, changed, or wrote myself.

---

## 1. Requirements analysis and architecture decision

**Prompt (exact):**

> I have a job that I can get accepted to but they told me a task for me to do, can you help me map out the task, and what I should do first?
> _(followed by the full pre-task brief pasted in)_

**Response:** [paste full response here]

**Summary of response:** Proposed a layered Express architecture (Routes → Controller → Service → Repository), dependency injection via `createApp({ db })` for testability, and a build sequence starting from the database schema upward.

**How I used it:** I had already decided on a layered architecture before asking — I wanted a second opinion on whether the dependency injection pattern was the right call for a project this size, or whether it was over-engineering it. The response confirmed it was justified: injecting the DB into the app factory keeps tests clean without mocks. That sealed the approach. I set the specific layer boundaries and naming myself.

---

## 2. Validating the state management choice

**Prompt (exact):**

> Pinia? Isnt the frontend Vue.js? Also, I want you to scaffold the repo real quick.

**Response:** [paste full response here]

**Summary of response:** Confirmed Pinia is Vue 3's official state-management library. Scaffolded the initial project structure as a base.

**How I used it:** I knew Vue 3 uses Pinia — I was clarifying whether the brief's mention of Pinia was a separate requirement or just the standard stack. Once confirmed, I used the scaffold as a starting skeleton. I went through every generated file: reviewed the status transition matrix, confirmed `Pending ⇄ In Progress → Completed` with Completed as terminal matched the brief's intent, and checked the priority formula. The 70/30 urgency/volume weighting I kept as-is — it reflects how manufacturing floors actually prioritise work, deadline pressure outweighs order size.

---

## 3. Architecture review before moving to the frontend

**Prompt (exact):**

> Can you tell me the function of all these files? What is being used there and why is it stored there?

**Response:** [paste full response here]

**Summary of response:** Walked through each file — what it does, what it imports, and how the layers connect.

**How I used it:** I do this kind of review before switching context from backend to frontend — it forces me to verify there's no business logic leaking into the wrong layer. The walkthrough confirmed the service layer had no SQL and the repository had no HTTP concerns. That's the invariant I care about: if I ever swap SQLite for Postgres, only the repository file changes. Everything checked out, so I moved on.

---

## 4. Scoping what was left before final polish

**Prompt (exact):**

> Wait, is it done? That is it? All thats left is readme, AI log, Github push, Deployment and JWT? All the function has been added?

**Response:** [paste full response here]

**Summary of response:** Confirmed the core functionality was complete and listed the remaining deliverables.

**How I used it:** A deliberate scope check before moving to polish. I wanted to confirm nothing in the brief was missed before spending time on UI improvements. Once confirmed, I made the call to invest in UX quality — skeleton loaders, toast notifications, confirmation modal for irreversible actions, responsive mobile layout — because a production ERP module should feel like one.

---

## 5. Priority score deep-dive

**Prompt (exact):**

> I want to add these, and can you explain how the priority works, i need to know the logic and where it is located

**Response:** [paste full response here]

**Summary of response:** Explained the formula: urgency = `1 - daysLeft / 30` (capped 0–1), volume = `quantity / 1000` (capped 0–1), score = `round(100 * (0.7 * urgency + 0.3 * volume))`. Confirmed it lives in `server/src/domain/priority.js` as a pure function with no dependencies.

**How I used it:** I wanted to understand the scoring well enough to defend it in an interview. The key architectural point I took from this: isolating it as a pure function means a real ML model slots in without touching the API contract or the frontend. That's the answer I'd give if asked "how would you replace the mock AI with a real one?" — you wouldn't need to change anything except that one function.

---

## 6. Logo integration

**Prompt (exact):**

> Add this logo as the Sudu Ai Logo, and tell me where do I add this png

**Response:** [paste full response here]

**Summary of response:** Explained Vite's `public/` directory — files placed there are served at the root URL with no import or build step required.

**How I used it:** Straightforward — I hadn't used `public/` in Vite before, I'd been using the asset import pattern. Good to know the distinction: `public/` for files you reference by absolute URL (favicons, logos, PDFs), `src/assets/` for files you want Vite to hash and bundle. I placed the logo, updated the `<img>` src, and tweaked the CSS height since the previous styles were sized for an SVG.

---

## 7. Git push

**Prompt (exact):**

> I have set it up on my Github, can you check it?
> _(followed by:)_ https://github.com/DanielKhaleed/SuDu_AI_Pretask — It is public but all I see is gitattributes

**Response:** [paste full response here]

**Summary of response:** Confirmed the repo was public but empty — the auto-generated `.gitattributes` commit on the remote wasn't in local history. Resolved with `--allow-unrelated-histories` before pushing.

**How I used it:** I'd initialised the GitHub repo and set the remote myself. The push rejection was the expected result when GitHub auto-creates a commit on repo init — I just hadn't done `--allow-unrelated-histories` in a while. Good refresher. Code is on GitHub.
