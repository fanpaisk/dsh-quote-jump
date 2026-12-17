# Upstream path

## Why this plugin is a shim

In DSH 0.2.2-rc.5, a quote is just Markdown blockquote text. The composer's QuoteNode stores the text and an optional QuoteSummary for display. Neither carries the originating session message, location, or selected-text offsets. The dsh-message-quotes plugin extracts only DOM text. That is why this plugin needs DOM anchors and a text fallback.

## Suggested native design

1. Capture the source in the existing selection action. The quote request should carry the originating message identity (session id plus message seq or turn location) and selected-text offsets. Prefer data from the conversation model over DOM anchors.
2. Persist an optional source field alongside the quote text in the draft schema (draft.ts / draft-editor.ts). It must not change the Markdown sent to the model. The summary fields label/title/detail/body are display-only and should not be overloaded.
3. Make the quote activatable. QuoteNode or the shared QuotePreview should accept an onActivate callback and expose a keyboard-accessible control, while keeping the current remove button independent.
4. Add a reveal operation through the existing conversation shell. DSH 0.3.0-rc.3 has ConversationViewRequest and ConversationFocusMap for revealing tool-call and request entities; add a message or quote-source focus kind there and implement it in ChatView, including expanding folded content, loading older history, scrolling, and highlighting. The operation belongs in the conversation layer, not in DOM selectors.
5. Cover the round trip in tests: capture a quote, serialize/restore the draft, send, activate the quote, reveal the source.

## Files that would be involved

- dsh-message-quotes/src/client/QuoteSelection.tsx and src/client/index.ts
- dsh-client-ui-conversation/src/client/contract/draft-editor.ts, contract/input.ts, draft.ts
- dsh-client-ui-conversation/src/client/input/editor/QuoteNode.tsx
- dsh-client-ui-primitives QuotePreview (bundled into the Web frontend in 0.2.2; in 0.3.0 a separate package)
- dsh-client-ui-chat ChatView / navigation-reveal code

## What is reusable

- src/core.js: normalizeText, selectionContext, pickSource, and their tests.
- The adapter's scroll/history behavior is a reference for what a reveal operation must handle.
- This repository can be archived or replaced if the behavior lands natively.

## Coordination

Two community plugins already provide click-to-jump-back and source highlighting (see docs/DECISIONS.md). A GitHub Discussions proposal should reference them so the effort is not duplicated and their edge cases can inform the native design.

## Status of DSH 0.3.0-rc.3

Reviewed 2026-12-17. The latest npm release (0.3.0-rc.3) still stores only quote text plus a display summary; QuotePreview still has no activation callback. The DOM markers this plugin uses are still present. Runtime validation on 0.3.x has not been done here (Node requirement mismatch; see docs/DECISIONS.md D11). The proposal is posted as [DSH Discussions #15908](https://github.com/deepseek-ai/deepseek-harness/discussions/15908). A public repository and npm links were added to the Discussion in a comment on 2026-12-17. Current status and next steps are in [docs/STATUS.md](STATUS.md). See docs/UPSTREAM_DISCUSSION.md for the text.

## Contribution channel (2026-12-17)

The official repository has GitHub issues disabled. CONTRIBUTING.md states that external pull requests are not accepted at the moment and that feedback and feature discussions go through GitHub Discussions. The upstream proposal is therefore a Discussion post, not an issue or a PR. The user posted it as https://github.com/deepseek-ai/deepseek-harness/discussions/15908 on 2026-12-17.
