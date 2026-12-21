# Weekly portfolio review

No API keys or custom repository secrets are needed. GitHub Actions collects public leads. Local Codex handles research, design and review through the signed-in Mac app.

## GitHub Actions

Once the discovery workflow and scripts are on main, the workflow runs Mondays at 14:17 UTC. For a manual run, choose Actions → Weekly portfolio discovery → Run workflow on main. The read-only job checks the YouTube channel and Apple Podcasts. It uploads a portfolio-leads artifact for 30 days. It never posts unverified results as public issues or changes the website.

## Local Codex

On Mondays at 1 PM local time, the scheduled Codex task runs `python3 .github/discovery/handoff.py` from the portfolio directory. It uses the signed-in GitHub CLI to read the latest successful weekly or manual run. If the workflow is unpublished, inaccessible or more than five days old, it runs the same collector locally. The command alone only prints leads. A manual GitHub run does not trigger Codex immediately.

Codex supplements those leads with public X, YouTube guest and podcast searches, following instructions.md. Public indexing and sign-in walls can hide results. Older channel results need date verification. No ordinary statuses qualify. Local Codex requires the Mac and Codex app to be available and uses the signed-in account's usage allowance.

Drafts and the review ledger live in ../portfolio-discovery/ outside the website. The task prepares per-item patches against an isolated copy, verifies them with check_patch.py and reports them for review. No automatic pushes, publication or PRs. The existing Pages deployment is unchanged.
