# Upstream path

## Why this plugin is a shim

In DSH 0.2.2-rc.5, a quote is just Markdown blockquote text. The composer's QuoteNode stores the text and an optional QuoteSummary for display. Neither carries the originating session message, location, or selected-text offsets. The dsh-message-quotes plugin extracts only DOM text. That is why this plugin needs DOM anchors and a text fallback.

## Suggested native design

1. Capture the source in the existing selection action. The quote request should carry the originating message identity (session id plus message seq or turn location) and selected-text offsets. Prefer data from the conversation model over DOM anchors.
2. Persist an optional source field alongside the quote text in the draft schema (draft.ts / draft-editor.ts). It must not change the Markdown sent to the model. The summary fields label/title/detail/body are display-only and should not be overloaded.
3. Make the quote activatable. QuoteNode or the shared QuotePreview should accept an onActivate callback and expose a keyboard-accessible control, while keeping the current remove button independent.
4. Add a reveal operation to the conversation/chat layer that can locate a message by location or seq, expand a collapsed group if needed, load older history, scroll, and highlight. ChatView already has history and reading services; the operation belongs there rather than in DOM selectors.
5. Cover the round trip in tests: capture a quote, serialize/restore the draft, send, activate the quote, reveal the source.

## Files that would be involved

- dsh-message-quotes/src/client/QuoteSelection.tsx and src/client/index.ts
- dsh-client-ui-conversation/src/client/contract/draft-editor.ts, contract/input.ts, draft.ts
- dsh-client-ui-conversation/src/client/input/editor/QuoteNode.tsx
- dsh-client-ui-primitives QuotePreview (built into the Web frontend)
- dsh-client-ui-chat ChatView / navigation-reveal code

## What is reusable

- src/core.js: normalizeText, selectionContext, pickSource, and their tests.
- The adapter's scroll/history behavior is a reference for what a reveal operation must handle.
- This repository can be archived or replaced if the behavior lands natively.

## Coordination

Two community plugins already provide click-to-jump-back and source highlighting (see docs/DECISIONS.md). An upstream issue or PR should reference them so the effort is not duplicated and their edge cases can inform the native design.
