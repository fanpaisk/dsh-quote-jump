# Architecture

## Layers

| Layer | File | Responsibility |
| --- | --- | --- |
| Pure matching | src/core.js | Text normalization, context extraction, candidate scoring. No DOM or Node APIs. |
| Browser adapter | src/client.js | Selection capture, composer quote detection, source lookup, scrolling, precise highlight or fallback, toast. |
| Host entry | src/index.js | Empty Cordis plugin so the bundle has a Loader entry. The feature is client-only. |
| Build | scripts/build.mjs | Inlines core.js into the browser factory and writes lib/client.js and lib/index.js. |

The browser module is shipped as a single file that calls window.__ModuleLoader__.load with package id dsh-quote-jump. It is plain JavaScript with no build-time dependencies; the build script only strips ESM syntax and wraps the two sources.

## Data flow

1. captureSelection runs on selectionchange (after a 60 ms settle) and on pointerdown in the capture phase. It reads the current browser selection, finds the enclosing [data-chat-anchor-key], and stores { text, anchorKey, before, after, ts } in a small in-memory list. The pointerdown capture is what preserves the source when clicking DSH's quote action collapses the selection.
2. A MutationObserver schedules scanQuotes only when a composer quote is added or changed; unrelated streaming updates are filtered out. For every unclassified [data-composer-quote], the adapter reads the quote text from [data-quote-preview-text]. A matching fresh selection consumes the most recent record and stamps the chip with data-quote-jump-id. Chips already present at install time are marked data-quote-jump-skip; they have no source record for this page.
3. Clicking a quote preview (not its remove button) resolves the source. The recorded anchor key wins if that message still contains the quote. Otherwise pickSource scores all visible [data-chat-anchor-key] elements.
4. jumpTo clears previous marks, stores the target anchor with the quote and its recorded context, and paints the source mark. paintMark projects text nodes of the anchor's [data-text-interaction-source] elements (falling back to the anchor) into normalized text with a character-to-DOM map, uses Core.pickOccurrence to choose the occurrence, and registers the resulting DOM Range with CSS.highlights under a private name. When that fails or the API is missing, it outlines the whole anchor with data-quote-jump-flash and shows a toast. jumpTo then asks the conversation scroller to leave DSH's bottom-follow state by dispatching a zero-delta wheel intent, calls scrollIntoView on the anchor, and starts the history-settle loop. Timers clear both kinds of mark. If the user interacts (wheel, touchstart, pointerdown or keydown), the loop stops immediately.

## DOM contract (DSH 0.2.2-rc.5)

| Selector | Used for | DSH source (approximate) |
| --- | --- | --- |
| [data-composer-quote] | Atomic composer quote host | dsh-client-ui-conversation/src/client/input/editor/QuoteNode.tsx |
| [data-quote-preview] | Clickable preview anchor and remove button container | dsh-client-ui-primitives QuotePreview |
| [data-quote-preview-text] | Full displayed quote text | dsh-client-ui-primitives QuotePreview |
| [data-chat-anchor-key] | Message or group anchor used as the source record | dsh-client-ui-chat/src/client/chat/ChatNodeSeat.tsx and ChatGroupSeat.tsx |
| [data-conversation-scroll] | Conversation scroll port and reader-intent target | dsh-client-ui-chat |
| [data-chat-history] | History paging status (idle/loading/pending) | dsh-client-ui-chat ChatView |
| [data-text-interaction-source] | DSH only shows the quote action for a selection inside one of these; the plugin also prefers these elements as roots for precise highlighting | dsh-client-ui-chat text-selection.ts |

If DSH changes any of these markers, update the constants at the top of src/client.js and add a test that fails for the old contract.

## Matching rules

- normalizeText converts CRLF to LF, removes zero-width characters, collapses whitespace to single spaces, and trims.
- pickSource requires the normalized quote to appear in a candidate message. The recorded source key adds 100 points so a duplicate phrase goes to the message that was actually quoted.
- Up to 32 characters of normalized context before and after the quote add 4 points each. Ties keep DOM order.
- A result is marked preferred only when the recorded anchor key matched and still contained the quote. Any other match produces the fallback toast.
- If no text matches, the plugin shows a toast and does not scroll to a random message.
- pickOccurrence applies the same context scoring within one message when locating the precise DOM range.

## Precise text highlighting

The primary mark is a CSS custom highlight (CSS.highlights + Highlight) over one Range. It does not mutate React-owned DOM and leaves the whole-message outline off. The range finder:

- searches the target anchor's [data-text-interaction-source] descendants first, then the anchor itself;
- projects visible text nodes in DOM order, inserting separators at block boundaries and BR elements, and skipping buttons, form controls, aria-hidden content (except .katex-html), .katex-mathml, .sr-only and [data-text-interaction-exclude];
- normalizes that projection while mapping every normalized character back to a text node and offset;
- calls Core.pickOccurrence so context handling matches pickSource;
- builds a DOM Range and verifies that its normalized text equals the quote before registering it.

If the API is missing or the range cannot be mapped, the source anchor receives data-quote-jump-flash and a toast explains the fallback. A new jump replaces the previous highlight; the mark expires after 2.8 seconds.

## History paging behavior

DSH lazily prepends older turns when the transcript approaches the top of the loaded range. A jump to a message near the top can therefore be displaced after the first scroll. The adapter keeps checking the target for about 4.5 seconds. While [data-chat-history] reports loading or pending, it waits; once history is idle and the target is not in the viewport, it re-centers the target with an instantaneous scroll. The loop stops when the reader scrolls, touches, points, or presses a key.

## Lifecycle

install(win) is idempotent and returns a disposer. apply(ctx) registers it through ctx.effect. The disposer removes every listener, the observer, timers, the injected style, transient attributes, any CSS highlight, and any toast. No host state or storage is created.

## Testing

- test/core.test.mjs: text normalization, context extraction, scoring, duplicate handling, occurrence picking.
- test/client.test.mjs: jsdom interaction tests for capture, chip association, precise range highlighting, inline formatting, fallback outline, remove button, missing source, idempotent dispose.
- test/bundle.test.mjs: checks the generated browser factory and the host entry.
- test/e2e.mjs: optional browser test against a running DSH Web UI. It verifies precise highlighting, needs an existing conversation, and cleans up after itself.
