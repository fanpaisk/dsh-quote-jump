# Decisions

## 2026-12-17

### D1 — Client-only plugin

The missing behavior is entirely in the browser UI. A no-op host entry keeps the package shape compatible with DSH bundles. No host service, session-log access, or network code is needed.

### D2 — Pure core, DOM adapter

Matching is isolated in src/core.js so it can be unit-tested and, if the feature moves upstream, reused. src/client.js holds every version-sensitive DOM detail. The UI only calls the core functions.

### D3 — In-memory source record plus text fallback

DSH 0.2.2-rc.5 quote nodes store only text. The composer draft schema accepts an optional display summary (label/title/detail/body), not a source message or offsets. The plugin therefore records the selection's message anchor and context in memory when the quote is created. After a page reload no record exists, so the plugin uses normalized text plus context and tells the user. Persisting conversation text in localStorage was rejected for privacy.

### D4 — No runtime dependencies

The browser half uses DOM APIs only. The generated lib/client.js is checked in and needs no build tool at install time. Development-only dependencies (jsdom, playwright-core) are used for tests.

### D5 — Narrow compatibility range

Tested with the 0.2.2-rc.5 desktop runtime's web server. DSH 0.2.1-rc.2 does not have message quotes, and the client DOM markers are not a stable public API. engines.dsh is >=0.2.2-rc.5 <0.3.0.

### D6 — Handle DSH history paging

A jump near the top of the loaded transcript triggers older-history loading and can move the target. The adapter waits for [data-chat-history] to settle and re-centers for a few seconds. A zero-delta wheel intent stops DSH from pulling the viewport back to the tail. The settle loop yields on any real reader input.

### D7 — Prior art exists; independent release is undecided

As of this date, at least these active open-source plugins already cover click-to-jump-back for quotes:

- https://github.com/BangBang-03/dsh-client-ui-quote
- https://github.com/zhao-guang-ai/dsh-quote-annotate-pro
- https://github.com/Sunday2Mo/dsh-file-quote

The second one also highlights annotations and sent-message quote blocks. This plugin's intended difference is scope and shape: one behavior, no runtime dependencies, pure matching core with tests, and a documented upstream path. Whether to publish another independent plugin or instead contribute to one of those projects / to DSH itself is a direction decision for the user, still open.

### D8 — Marketplace path is not a single official endpoint

The in-app Discover tab reads plugin indexes the user configures; the shipped profile had no default index. The packages are @deepseek-ai/dsh-plugin-market and @deepseek-ai/dsh-plugin-market-index. Community markets exist, including dsh-plugin.org (community-run, not affiliated with DeepSeek), dsh-market, and awesome-dsh-plugin. No public official DSH plugin submission endpoint was found on 2026-12-17. The exact index or market to submit to remains open.

### D9 — Do not add third-party market authorization yet

dsh-plugin.org requires a statement in README authorizing that community site to list the repository. That statement was not added because the marketplace choice is still open.

### D10 — Local test installation

The plugin is linked into ~/.dsh/profiles/web only, with config backups named *.bak-20261217-112836. The desktop profile was not modified, so the running desktop app is unaffected. A separate Web server with the 0.2.2-rc.5 runtime was used for verification.
