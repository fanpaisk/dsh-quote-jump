# Upstream discussion draft

Status: draft, not posted. Channel: GitHub Discussions in https://github.com/deepseek-ai/deepseek-harness. The repository has issues disabled and its CONTRIBUTING.md says external pull requests are not accepted at the moment, so this is a proposal post rather than an issue or PR.

Suggested category: Ideas (or the closest available)
Suggested title: Make composer quotes reveal their source message
Posting link: https://github.com/deepseek-ai/deepseek-harness/discussions/new/choose

## Context

In DSH 0.2.2-rc.5 and 0.3.0-rc.3, a composer quote is an atomic Markdown blockquote node. `DraftQuote` and `QuoteNode` store the quote text and an optional display `QuoteSummary` (label/title/detail/body). They do not store the originating session message, its location, or the selected range. `dsh-message-quotes` captures only the DOM selection text and calls `inputActions.insertQuote(text)`. The shared `QuotePreview` has props `text`, `summary`, and `removal`; it has no activation callback.

Later, a reader cannot reliably find the original message. Text search is ambiguous when the same phrase appears more than once, and quotes in restored drafts have no provenance at all.

Community plugins already implement click-to-jump-back with client-side DOM records (see Prior art). A native source field would remove the heuristics and survive reloads, folding, and history paging.

## Proposal

1. **Capture a source when the quote is created.** Extend the selection action request, or the `QuoteSelectionAction` owner props, with the source message location (session id plus message id/seq or turn/step location) and the selected-text offsets. Prefer conversation-model data over DOM anchors.
2. **Persist optional quote source metadata.** Add a source field to `DraftQuote` and the QuoteNode serialization path, and allow it in the draft schema. Older drafts without it remain valid. The Markdown sent to the model must stay exactly the blockquote text; the source is UI metadata only.
3. **Make the quote activatable.** Add an `onActivate` callback (and a keyboard-accessible role/control) to `QuoteNode` / `QuotePreview`. Keep the existing composer-only removal button independent.
4. **Reveal through the conversation shell.** DSH 0.3.0-rc.3 already has `ConversationViewRequest` and `ConversationFocusMap` for revealing a `tool-call` or `request` entity. Add a message-level focus (for example `message: { id }` or `quote-source`) and let ChatView consume it, loading older history and expanding folded content as needed before scrolling and highlighting.
5. **Test the round trip.** Quote creation → draft serialization/restoration → send → activate the quote → reveal and highlight the source, including duplicate text and a quote in history that is not currently loaded.

## Compatibility

If the source is optional, old sessions and drafts continue to render as today. The new UI action should only appear for quotes created with source metadata.

## Validation available today

A client-only prototype, `dsh-quote-jump` (0.1.1), implements the UX on 0.2.2-rc.5 with 18 unit tests and a browser E2E test. It records the selection anchor in memory and falls back to text matching after reload; precise source text is highlighted with the CSS Custom Highlight API, and it waits for history paging before settling the scroll. The core is src/core.js and the DOM adapter is src/client.js; a repository link will be added if/when the prototype is made public.

## Prior art

- https://github.com/BangBang-03/dsh-client-ui-quote
- https://github.com/zhao-guang-ai/dsh-quote-annotate-pro
- https://github.com/Sunday2Mo/dsh-file-quote

Their existence suggests demand; a native source field and reveal path could also make their anchoring more reliable.

## Contribution

I understand from CONTRIBUTING.md that external pull requests are not accepted at the moment. I am posting this as a feature proposal; if the team wants to pursue it, the design above is ready to be adapted.

## Open questions

- Should source survive fork, compaction, or session branching, and how should it be remapped?
- Should activation be a click on the whole preview, or a separate small control?
- Should the reveal target be the whole message or the exact selected range?
