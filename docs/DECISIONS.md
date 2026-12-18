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

A later attempt to install the same package into the desktop profile with the bundled CLI was rejected: `error: profile "desktop" is managed exclusively by the Electron application`. The desktop profile files were compared with the pre-attempt backups and were unchanged. Desktop installation must go through the app's Plugins dialog; the optional local directory spec is supported by the underlying plugin manager.

### D11 — DSH 0.3.0-rc.3 review (2026-12-17)

The latest @deepseek-ai/dsh on npm is 0.3.0-rc.3; this machine runs 0.2.2-rc.5. Source review of the 0.3.0 quote-related packages found:

- The quote DOM markers (composer quote, preview, preview text, chat anchor, chat history, conversation scroll) still exist.
- QuotePreview props remain text/summary/removal. DraftQuote and QuoteNode still store only text and summary; message-quotes still passes text only. No native quote-source field exists.
- A new ConversationViewRequest / ConversationFocusMap path exists for revealing tool-call and request entities. A message or quote-source focus would be a natural extension point for the upstream proposal.
- Runtime verification on 0.3.0 was not possible here: the package requires Node ^24.22.3 or >=26.13.1 while this machine has Node 24.14.0.

engines.dsh therefore stays >=0.2.2-rc.5 <0.3.0. Widen the range only after a runtime E2E pass.

### D12 — Highlight only the quoted text (0.1.1)

User testing showed that outlining the whole source message was too coarse: the box covered the whole message even though the quote was a small phrase. The primary mark is now a DOM Range registered with the CSS Custom Highlight API, so no React-owned DOM is mutated. The adapter maps visible text nodes, normalizes and scores with the same core rules, and verifies the range text before registering it. If the API is missing or the range cannot be mapped, the source message is outlined and a toast explains the fallback. Tests cover exact range isolation, inline formatting, and fallback; the browser E2E asserts the highlighted range text.

### D13 — Footprint and background work (2026-12-17)

The user asked why a small tool occupies about 36-42 MB in the local checkout and whether it consumes resources. Measured: node_modules is 42 MB (jsdom and playwright-core, test-only), .git is 396 KB, runtime dependencies are empty, the npm tarball at 0.1.1 is 14 files / 22.8 kB compressed / 63.5 kB unpacked, and lib/client.js is about 25 kB uncompressed. The MutationObserver now filters childList and characterData records so it only schedules a scan when a composer quote is added or changed; streaming updates outside quotes are ignored. There is no polling, worker, network, storage, telemetry or model call. Unit tests (18) and the browser E2E passed after the change.

### D14 — Upstream channel is GitHub Discussions (2026-12-17)

The official repository https://github.com/deepseek-ai/deepseek-harness is public (MIT) with default branch master. Its GitHub issues are disabled and Discussions are enabled. CONTRIBUTING.md states that the project cannot accept external pull requests at the moment and asks readers to report issues or bugs in GitHub Discussions and upvote proposals. B is therefore a GitHub Discussions feature proposal, not an issue or PR. Posting requires a GitHub sign-in; this session has no authenticated GitHub access. The prepared proposal was moved to docs/UPSTREAM_DISCUSSION.md. The user posted the proposal as https://github.com/deepseek-ai/deepseek-harness/discussions/15908 on 2026-12-17.

### D15 — Run A and B in parallel (2026-12-17)

After posting the upstream Discussion, the user decided to proceed with independent publication (A) while the upstream proposal (B) waits. The two do not conflict: a public GitHub repo and npm package give the Discussion a concrete demo and link, and if the native proposal is later accepted the standalone plugin can be marked as the reference implementation or deprecated. The READMEs now include the Discussion link and the dsh-plugin.org listing authorization. Local A preparation is complete (18 tests pass, npm pack 22.8 kB tarball, MIT); all remaining A steps require GitHub/npm credentials, which were absent at that point. SSH authentication was then confirmed, the user created the repository, and main was pushed at 860521a on 2026-12-17. Remaining blockers are npm authentication and GitHub API authentication; see docs/RELEASE.md.

### D16 — Publish 0.1.1 and open the marketplace submission (2026-12-17)

The user completed npm interactive 2FA and GitHub CLI login. dsh-quote-jump@0.1.1 was published manually; the GitHub repo was pushed over SSH, description/topics/homepage were set, and a comment with repo/npm links was added to Discussion #15908 (comment 20480228). The repository and npm installation requirement was verified by installing the published package with the bundled DSH 0.2.2-rc.5 CLI in an isolated temporary DSH_HOME. The dsh-plugin.org submission issue is #1171; review is pending. Because 0.1.1 was published manually, publish.yml was changed to workflow_dispatch-only so tag pushes cannot republish. Remaining risks: DSH 0.3.x was not runtime-tested, and desktop Plugins -> Add plugin was not separately verified.

### D17 — Superseded open decisions at handoff (2026-12-17)

D7 (whether to publish independently), D8 (which marketplace to use), and D9 (not adding a marketplace authorization statement) were written before the user's decisions and are now superseded by D15 and D16. Treat them as historical; the current resolution is: independent 0.1.1 release, primary marketplace dsh-plugin.org, README authorization statements added, submission issue #1171. Older entries D1–D14 use a compact format; where a rejected alternative is not recorded, do not invent one. Keep the append-only history rather than rewriting it. Current status and next steps are in docs/STATUS.md.

### D18 — Desktop verified, 0.3.x deferred, spin off a learning plugin project (2026-12-17)

The user reported that desktop installation and quote-jump testing work without problems (no further details recorded). The user decided not to deal with DSH 0.3.x for now: engines.dsh stays `>=0.2.2-rc.5 <0.3.0` and no Node upgrade is planned in this repository.

The user stated that dsh-quote-jump was only a small usable milestone; the real goal is a broader DSH learning/review plugin: take notes at any time, add tags and bookmarks, freely build knowledge frameworks, get an overview of those frameworks, and other practical study features. The user wants dsh-quote-jump kept as-is and a new project space/repository started for the learning plugin. The new repository name, directory, MVP scope, data storage, and platform targets are not decided yet and are being collected with the requirement-coach approach; dsh-quote-jump is frozen and serves only as a reference (especially its jump-to-source and exact-highlight behavior).

### D19 — Community marketplace status and awesome-dsh-plugin submission (2026-12-18)

The user noticed that dsh-plugin.org is community-run rather than official, and asked what the official and largest DSH plugin markets are. Findings verified against repositories and READMEs on 2026-12-18:

- DSH has **no official plugin market/index or official submission endpoint**. The official optional `@deepseek-ai/dsh-experimental-plugin-market-bundle` only mounts a Discover tab for user-configured indexes, is disabled by default, and its README says "There is no official index". The official feature route remains Discussion #15908.
- Community channels: `dshplugin/dsh-plugin-hub` (dsh-plugin.org) ~610 stars; `dsh-market/dsh-market` (the market app, dshmarket.com) ~15,000 stars but its README explicitly says it is not the catalog and entries come from `awesome-dsh-plugin/awesome-dsh-plugin` (~26,816 stars, curated list/index source). Submitting to dsh-market directly would be the wrong repository.
- dsh-plugin.org issue #1171 was closed as `COMPLETED` on 2026-12-18T06:20:16Z; maintainer comment accepted it for the next scheduled scan (listing URL not yet visible at handoff). This is a community listing, not official endorsement.
- User asked to submit to the largest community market. Opened PR #24247 to awesome-dsh-plugin on 2026-12-18: one file `data/plugins/fanpaisk__dsh-quote-jump.yml`, category `session`, bilingual description; fork `fanpaisk/awesome-dsh-plugin`, branch `add-dsh-quote-jump`. PR was OPEN/MERGEABLE with CI pending at handoff. Merged entries feed awesome-dsh-plugin and are picked up by dsh-market/dshmarket.com. Rejected alternatives: treating dsh-plugin.org acceptance as official; opening a PR against dsh-market (its README says not the catalog); waiting for an official market (none exists).
- The learning plugin fork was created at `G:\pugin-creat\dsh-study-frame` with its own docs/handoff; this repository is frozen for code and updated only for marketplace/docs work or explicit user requests.
