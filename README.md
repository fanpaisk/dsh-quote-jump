# dsh-quote-jump

Click a quote block in the DSH composer to jump back to the message the text came from.

Status: 0.1.1, [published on npm](https://www.npmjs.com/package/dsh-quote-jump). Tested against DSH 0.2.2-rc.5.

Upstream proposal for a native implementation: [DSH Discussions #15908](https://github.com/deepseek-ai/deepseek-harness/discussions/15908).

## What it does

DSH lets you select text inside a message and turn it into an atomic quote in the composer. This plugin records where that text came from and makes the composer quote clickable:

1. Select text inside one chat message.
2. Click **Quote text** (the label is localized by DSH).
3. Later, click the quote in the composer.
4. The source message scrolls into view and only the quoted text is highlighted.

If no source record exists (for example after a page reload restored the draft), the plugin falls back to normalized text plus surrounding context and a toast tells you that this was a text match.

The model-visible quote and the send path do not change. The plugin has no runtime dependencies, makes no network requests, and stores no conversation content.

## Requirements

- DSH >= 0.2.2-rc.5 and < 0.3.0. DSH 0.2.1-rc.2 does not have the message quote feature.
- A Web UI profile or the desktop app. Tested with `dsh --profile web`; the desktop app uses the same client but needs a restart after the first install.
- Node.js >= 20 for development and tests only.

## Install

Web profile, from npm:

    dsh plugin --profile web add dsh-quote-jump

Desktop app: open **Plugins → Add plugin**, enter the package name, install and enable it, then quit and reopen the app. The desktop profile is managed exclusively by the Electron application; the dsh CLI refuses to modify it.

Adding or removing a package requires a restart of the profile or app. Editing an already loaded client plugin can use DSH's live reload, but the first install does not.

Web profile, from source:

    dsh plugin --profile web add github:fanpaisk/dsh-quote-jump

Web profile, local checkout while developing:

    dsh plugin --profile web add "link:/absolute/path/to/dsh-quote-jump"

For the desktop app, the same local checkout can be added through **Plugins → Add plugin** by entering the absolute directory path (the underlying plugin manager accepts local absolute directories; if your dialog rejects it, use the published npm name instead).

## Known limitations

- Only quotes in the composer are clickable. Quote blocks in already-sent messages and quotes created by plugins that supply a summary (label/title/body) instead of raw extracted text are not supported.
- Source records are held in memory for the current page. After a reload, restored drafts use the text+context fallback; if the same text appears in several messages, the wrong occurrence may be chosen.
- Precise highlighting uses the CSS Custom Highlight API. If the Web UI lacks that API, or the quoted text cannot be mapped back to the rendered DOM, the plugin falls back to outlining the whole source message and shows a toast.
- The source message must be in the loaded transcript. A message inside unloaded history or a collapsed block that is not rendered cannot be scrolled to; the plugin shows a toast instead.
- The integration targets DSH DOM markers from 0.2.2-rc.5 (listed in docs/ARCHITECTURE.md). A DSH UI change can break it until the selectors are updated.
- Selecting across more than one text source is not a valid DSH quote and is ignored.

## Compatibility

See package.json engines. The supported range is intentionally narrow while the integration is DOM-based.

Latest DSH on npm as of 2026-12-17 is 0.3.0-rc.3. Its quote-related source still has the same DOM hooks and still lacks native quote-source metadata, but it was not runtime-tested here: this machine has DSH 0.2.2-rc.5 and Node 24.14.0, while the 0.3.0 CLI requires Node ^24.22.3 or >=26.13.1. Treat 0.3.x as unsupported until it is tested. If you test another DSH version, open an issue with the version and the outcome.

## Size and resource use

At 0.1.1 the published package has 14 files: about 22.8 kB tarball and 63.5 kB unpacked. It has no runtime dependencies, and the browser code is one uncompressed JavaScript file of about 25 kB.

The local checkout looks much larger (the test dependencies alone are about 42 MB) because jsdom and playwright-core are development-only and are not installed with the plugin. The git metadata is under 0.5 MB; node_modules is ignored.

At runtime the plugin:

- listens to selectionchange, pointerdown and click on the document;
- observes DOM mutations, but only schedules a scan when a composer quote is added or changed; ordinary streaming updates elsewhere do not scan the DOM;
- reads the selected or visible text only while quoting or on a click;
- keeps at most eight recent selection records in memory;
- runs scroll and highlight timers only around a jump, cancelling them on user input or dispose.

There is no polling, worker, network request, storage, telemetry, model call, or runtime build step.

## Privacy

All work happens in the browser. The plugin reads the current selection and visible message text, keeps at most eight recent selection records for the current page, and drops them after 30 seconds. It writes no storage and makes no network requests. It only registers a temporary CSS custom highlight (or a temporary outline attribute when exact text cannot be mapped) and shows a temporary toast.

## Architecture and decisions

- docs/ARCHITECTURE.md: layers, DOM contract, matching rules, scroll behavior.
- docs/UPSTREAM.md: what a native DSH implementation should look like.
- docs/DECISIONS.md: design decisions, including prior art.
- docs/STATUS.md: current status, acceptance evidence, next steps, and open questions.
- docs/RELEASE.md: historical 0.1.1 release record and artifacts.
- docs/UPSTREAM_DISCUSSION.md: upstream GitHub Discussions proposal for DSH (posted as #15908).
- docs/SUBMISSIONS.md: marketplace submission details (dsh-plugin.org #1171).

## Development

    npm install
    npm test
    npm run build

`npm test` builds lib/client.js, runs the pure matching tests, the jsdom adapter tests, and a bundle smoke test.

A browser smoke test needs a running DSH Web UI that already has a conversation with at least one long message:

    node test/e2e.mjs "<dsh web url>" "<conversation title text>"

The test selects text in that conversation, creates a quote, scrolls the transcript away, clicks the quote, checks that the source becomes visible and the quoted text is precisely highlighted, then removes the quote. It needs a browser with the CSS Custom Highlight API (Edge or Chromium). Do not run it in a conversation whose unsent composer content you care about. By default it launches Microsoft Edge through playwright-core; set PLAYWRIGHT_CHANNEL to another installed channel if needed.

## Marketplace listing

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

## License

MIT
