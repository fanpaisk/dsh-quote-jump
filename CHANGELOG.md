# Changelog

## 0.1.1 — 2026-12-17

- Highlight only the quoted text with the CSS Custom Highlight API instead of outlining the whole source message.
- Show a toast when precise highlighting is unavailable or the text cannot be mapped, and fall back to the message outline.
- Support quoted text spanning multiple inline nodes; add tests for exact ranges, inline formatting, and fallback.
- The browser E2E now verifies the highlighted range text.
- Filter DOM mutation records so streaming updates outside composer quotes do not schedule scans; document the package footprint.

## 0.1.0 — 2026-12-17

- First working version.
- Click a composer quote to scroll to its source message and outline it briefly.
- Records the selected message anchor in memory; falls back to normalized text and context, with a user-visible notice.
- Handles DSH history paging triggered by jumps near the top of the transcript.
- Unit tests for matching, jsdom adapter tests, bundle smoke test, and a browser E2E script.
