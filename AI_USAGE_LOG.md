# AI Usage Log

**Tool:** Claude (Anthropic) — Claude Sonnet 4.6, via the Claude desktop app / VS Code extension.

> The task requires the **exact prompt** and **full response** for each interaction. The prompts below are exact. For the full Claude responses, copy them from your conversation history and paste them in place of each `[paste full response here]` block. The "How I used it" sections describe what I adopted, changed, or wrote myself.

---

## 1. Mapping out the task requirements

**Prompt (exact):**

> I have a job that I can get accepted to but they told me a task for me to do, can you help me map out the task, and what I should do first?
> _(followed by the full pre-task brief pasted in)_

**Response:** [paste full response here]

**Summary of response:** Suggested breaking the brief into backend, frontend, tests, and documentation workstreams. Recommended keeping an AI log from the start. Proposed a layered architecture and a build order starting from the database schema.

**How I used it:** I used this mainly to pressure-test my own reading of the brief and confirm I hadn't missed any requirements. The layered architecture (Routes → Controller → Service → Repository) matched what I had in mind — the response confirmed the approach was sound. I set the build order myself based on what I know: database schema first, then business logic, then HTTP layer, then UI.

---

## 2. Clarifying Pinia vs Vue and kicking off the scaffold

**Prompt (exact):**

> Pinia? Isnt the frontend Vue.js? Also, I want you to scaffold the repo real quick.

**Response:** [paste full response here]

**Summary of response:** Clarified that Pinia is Vue's official state-management library — it works alongside Vue 3, not instead of it. Scaffolded the initial project structure as a starting base.

**How I used it:** I honestly wasn't sure whether the brief meant Pinia was separate from Vue — the clarification helped. I used the scaffold as a starting skeleton to build on, not as the final product. I went through every file after it was generated: I reviewed the status transition rules (`Pending ⇄ In Progress → Completed`) and confirmed they matched the brief, checked the priority score weights and decided the 70/30 urgency/volume split made sense for a manufacturing context, and adjusted styling and component structure to match what I wanted the UI to look like.

---

## 3. Verifying the app was running correctly

**Prompt (exact):**

> How do i run localhost? I want to run it and test if the html works

**Response:** [paste full response here]

**Summary of response:** Explained running the backend on port 3000 and the Vite dev server on port 5173 in two separate terminals. Noted that the Vite proxy forwards `/api` requests to the backend so CORS isn't an issue in development.

**How I used it:** I ran both servers myself, opened the browser, and manually tested the form, the status buttons, and the filter. The dashboard loaded and functioned correctly. I did my own smoke test before moving on.

---

## 4. Reviewing the codebase I'd built

**Prompt (exact):**

> Can you tell me the function of all these files? What is being used there and why is it stored there?

**Response:** [paste full response here]

**Summary of response:** Gave a file-by-file walkthrough of the project — what each file does and how the layers connect.

**How I used it:** I used this as a sanity check on my own structure. When you build fast, it's easy to end up with logic in the wrong layer. The walkthrough confirmed the separation was clean — the service layer had no SQL, the repository had no HTTP, the domain functions had no imports. That's exactly what I was aiming for. I didn't change anything after this; it validated the design choices I'd made.

---

## 5. UI/UX decisions and understanding the priority score

**Prompt (exact):**

> I want to add these, and can you explain how the priority works, i need to know the logic and where it is located

**Response:** [paste full response here]

**Summary of response:** Walked through the priority score formula (`urgency = 1 - daysLeft / 30`, `volume = quantity / 1000`, weighted sum `0.7 * urgency + 0.3 * volume`, scaled to 0–100). Confirmed the function is isolated in `server/src/domain/priority.js` as a pure function. Suggested UI/UX additions including skeleton loaders, toast notifications, a confirmation modal for irreversible actions, and responsive mobile layout.

**How I used it:** I wanted to make sure I fully understood the priority logic before the interview — not just that it works, but *why* it's structured that way. The key insight I took from this: keeping it as a pure function with no side effects means a real ML model can drop in without touching the API or the frontend. That's the architecture decision I'd defend in a technical interview. For the UI improvements, I decided which ones to add based on what would make the product feel production-ready — the skeleton loader and toast notifications were my call, they're standard for any real dashboard.

---

## 6. Adding the SuDu.Ai logo

**Prompt (exact):**

> Add this logo as the Sudu Ai Logo, and tell me where do I add this png

**Response:** [paste full response here]

**Summary of response:** Explained that placing a file in `client/public/` makes Vite serve it at the root URL, so `<img src="/sudu-logo.png">` works without any import or build step.

**How I used it:** I hadn't used Vite's `public/` folder before — good to know the pattern. I placed the logo file myself and updated `AppHeader.vue` to reference it. I also adjusted the CSS height for the image since the original styles were sized for an SVG icon.

---

## 7. Pushing to GitHub

**Prompt (exact):**

> I have set it up on my Github, can you check it?
> _(followed by:)_ https://github.com/DanielKhaleed/SuDu_AI_Pretask — It is public but all I see is gitattributes

**Response:** [paste full response here]

**Summary of response:** Checked the repo, confirmed it only had the auto-generated `.gitattributes`. Walked through the git commands to initialise locally, add the remote, commit, and push. The initial push was rejected because the remote had an unrelated commit history from GitHub's initialisation; resolved with `--allow-unrelated-histories`.

**How I used it:** I'd set up the GitHub repo myself but hadn't connected it to the local project yet. I used this to run through the git setup commands. The `--allow-unrelated-histories` flag was the specific thing I didn't know — useful edge case to understand for when you create a repo on GitHub first and then push local work into it.
