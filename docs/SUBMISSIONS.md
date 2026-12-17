# Marketplace submissions

Status: not submitted yet. Primary target is https://dsh-plugin.org/ (community-run). README now contains its authorization statement; public GitHub repo and npm release are still pending. No public DSH-official plugin submission endpoint was found on 2026-12-17.

## What DSH itself exposes

The in-app Discover tab is driven by plugin indexes the user configures (@deepseek-ai/dsh-plugin-market and @deepseek-ai/dsh-plugin-market-index). The shipped Web profile had no default index, so adding an index source is a user action, not a submission to an official catalog. Publication to npm is still required for install commands that name a package.

## Community channels found

- https://dsh-plugin.org/ — community-run, explicitly not affiliated with DeepSeek. To be listed: public GitHub repo, topic dsh-plugin, root package.json, exported apply(ctx), install command in README, and a README authorization statement. An npm package is needed for its plugin center. Submission goes through its issue form.
- https://github.com/dsh-market/dsh-market — community marketplace app; its README says the repo is not the catalog and asks not to PR plugin entries to it.
- https://github.com/awesome-dsh-plugin/awesome-dsh-plugin — curated list that also provides an index source.

The README authorization statement for dsh-plugin.org has been added to both README files. Nothing has been submitted yet; the public GitHub repository and npm release are still pending.

## Copy for the dsh-plugin.org issue template

Repository: https://github.com/fanpaisk/dsh-quote-jump

One-line value: Click a quote in the DSH composer to jump back to its source message and highlight only the quoted text; precise for quotes made in the current page and falls back to text matching after reload.

Capability category: 会话与消息 / 消息增强

Install command (Web): dsh plugin --profile web add dsh-quote-jump
Desktop install: use Plugins → Add plugin in the desktop app (the dsh CLI refuses to modify the desktop profile).

Compatibility: DSH >= 0.2.2-rc.5 < 0.3.0, tested on Windows with the Web profile of the 0.2.2-rc.5 runtime; the desktop app uses the same client but was not separately verified. Latest DSH 0.3.0-rc.3 has the same quote DOM hooks and still lacks native quote-source metadata, but was not runtime-tested here.

License: MIT

Known limits: composer quotes only; source records are in-memory and reload uses text fallback; sent-message quote blocks and summary-based quotes are not clickable; requires DSH 0.2.2-rc.5; DOM selectors are version-sensitive.

The README now contains this sentence:

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

## Required credentials

- GitHub login/session to create and push fanpaisk/dsh-quote-jump.
- npm login or token to publish dsh-quote-jump.
- If a specific community index is chosen, access to that index's repository or its submission process.
