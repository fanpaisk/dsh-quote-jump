# Marketplace submissions

> Historical submission record. Current status and next steps are authoritative in [docs/STATUS.md](STATUS.md).

Status: submitted on 2026-12-17 to dsh-plugin.org as issue #1171 — **accepted (issue CLOSED / COMPLETED on 2026-12-18), waiting for the next scheduled scan to appear on the site**. Also submitted on 2026-12-18 to awesome-dsh-plugin as PR #24247; the PR is OPEN/MERGEABLE with CI pending. dsh-plugin.org and awesome-dsh-plugin are community projects, not affiliated with DeepSeek. DSH has no official plugin market/index or official submission endpoint; the built-in optional Discover feature reads only index sources the user adds and ships with no default index.

## Submission — dsh-plugin.org

- Issue: https://github.com/dshplugin/dsh-plugin-hub/issues/1171
- State at handoff (2026-12-18): `CLOSED` / `COMPLETED`, closedAt `2026-12-18T06:20:16Z`.
- Maintainer comment (yacuo): README already contains the listing statement and meets the listing requirements; the entry enters the directory in the next scheduled scan and will be displayed at https://dsh-plugin.org. The maintainer also said the plugin center inside DSH only shows npm one-click-installable plugins, and dsh-quote-jump is published on npm.
- Listing URL: not confirmed yet at handoff (`https://dsh-plugin.org/plugins?q=dsh-quote-jump` returned no match); record it here and in `docs/STATUS.md` once the scan has run.
- Submission details: Repository https://github.com/fanpaisk/dsh-quote-jump; npm https://www.npmjs.com/package/dsh-quote-jump (0.1.1); category Sessions & Messages (session); MIT; public repo; topic `dsh-plugin`; install verified with bundled DSH 0.2.2-rc.5 CLI in an isolated temporary DSH_HOME; README has English and Chinese listing authorization statements.

## Submission — awesome-dsh-plugin (PR #24247)

- PR: https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/24247
- Title: `Add fanpaisk/dsh-quote-jump`
- Branch: `fanpaisk:add-dsh-quote-jump` → `awesome-dsh-plugin:main`; fork `fanpaisk/awesome-dsh-plugin` created 2026-12-18.
- Single added file: `data/plugins/fanpaisk__dsh-quote-jump.yml`
  ```yaml
  url: https://github.com/fanpaisk/dsh-quote-jump
  name: fanpaisk/dsh-quote-jump
  category: session
  description:
    en: Click a quote in the DSH composer to jump back to its source message and highlight only the quoted text.
    zh: 点击 DSH 输入框中的引用，跳回该引用所属的来源消息，并只高亮被引用的文字。
  ```
- Status at handoff (2026-12-18T06:59Z): `OPEN`, `MERGEABLE`, PR check `QUEUED`/`pending`.
- Requirements: repo created 2026-12-17T06:50:21Z (PR created 2026-12-18T06:51:00Z, ≥1 day old); package.json declares `dsh.bundle` + `dsh.client`; topic `dsh-plugin`; npm published; MIT. READMEs are generated and were not edited.
- Why awesome-dsh-plugin: its catalog feeds dsh-market (https://github.com/dsh-market/dsh-market, ~15,000 stars, dshmarket.com), while awesome-dsh-plugin itself is the curated registry (~26,816 stars). The dsh-market repo is the market app, not the catalog; its README asks contributors to PR entries to awesome-dsh-plugin instead. Both are community-run; dsh-plugin.org is ~610 stars.
- After merge: the entry should appear in awesome-dsh-plugin's list and be picked up by dsh-market / dshmarket.com; record the listing URL here.

## Other channels

- **Official DSH**: no official plugin market/index or submission endpoint as of 2026-12-18. The official `@deepseek-ai/dsh-experimental-plugin-market-bundle` only adds a Discover tab for user-configured third-party indexes; its README states "There is no official index" and shipped profiles leave it disabled. Official route for the feature itself remains GitHub Discussions #15908 (official repo has Issues disabled and does not accept external PRs).
- https://github.com/dsh-market/dsh-market is the community marketplace app; it is not the catalog and does not take plugin-entry PRs. Its catalog comes from awesome-dsh-plugin.
- https://github.com/awesome-dsh-plugin/awesome-dsh-plugin is the curated registry/index source; PR #24247 submitted there on 2026-12-18.
- https://dsh-plugin.org is a community directory; #1171 accepted pending scan.
- No official DSH plugin submission endpoint was found.

## Notes

- The site's English requirement page asks for a listing statement linked to https://dsh-plugin.org/; both README files include both the English and Chinese statements.
- Community listing is not an official endorsement or security review.
