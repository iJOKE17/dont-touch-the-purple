<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Agent / PR rules for this repo

## Pull requests — visual proof required

When opening or updating a PR that changes **UI, UX, layout, or visible game behavior**:

1. **Before** — capture the relevant screen(s) on current `main` (or the base branch) *before* applying the change.
2. **After** — capture the same screen(s) *after* the change, with the same viewport when possible (mobile and/or desktop).
3. Attach both in the **PR description** (or as PR comment images) with clear labels:
   - `### Before`
   - `### After`
4. Prefer real product screenshots (browser / device). If the app cannot be run in the agent environment, note that limitation and use the best available preview (e.g. Storybook, static export, or ask the maintainer for a preview URL).
5. Pure backend / refactors with **no visible UI change** may skip screenshots; state explicitly in the PR: `No UI change — screenshots N/A`.

## PR description checklist

- [ ] Summary of what changed and why
- [ ] Before / After screenshots (or N/A with reason)
- [ ] Test plan (manual steps)
- [ ] Firebase / env setup notes if auth or config is involved
