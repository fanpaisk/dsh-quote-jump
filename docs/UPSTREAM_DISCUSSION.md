# 上游 Discussion 提案

状态：已发布，2026-12-17：https://github.com/deepseek-ai/deepseek-harness/discussions/15908 。渠道说明：该仓库已关闭 Issues，且 CONTRIBUTING.md 说明目前不接受外部 Pull Request，所以这是一份功能建议帖，不是 issue 或 PR。

补充回复（仓库和 npm 链接）：https://github.com/deepseek-ai/deepseek-harness/discussions/15908#discussioncomment-20480228

发帖记录：
- 分类：Ideas（或最接近的分类）
- 标题：让输入框里的引用能跳回原文
- 入口：https://github.com/deepseek-ai/deepseek-harness/discussions/new/choose

## 背景

在 DSH 0.2.2-rc.5 和 0.3.0-rc.3 里，输入框中的引用是一个原子的 Markdown blockquote 节点。`DraftQuote` 和 `QuoteNode` 只保存引用文本以及可选的显示用 `QuoteSummary`（label/title/detail/body），不保存它来自哪条会话消息、消息位置或选区范围。`dsh-message-quotes` 也只取 DOM 选区文本，然后调用 `inputActions.insertQuote(text)`。共享的 `QuotePreview` 只有 `text`、`summary`、`removal` 三个 prop，没有激活动作。

结果是：稍后想回头看原文时，读者无法可靠地找到来源；同一段文字出现多次时，文本搜索会指错；刷新后被恢复的草稿则完全没有来源信息。

社区插件已经用客户端 DOM 记录实现了“点击引用跳回原文”（见“类似项目”）。如果引用本身能带来源字段，这些猜测就可以去掉，并在刷新、折叠和历史分页后仍然可靠。

## 建议

1. **创建引用时记录来源。** 在选区动作的请求里（或 `QuoteSelectionAction` 的 owner props 中）加入来源消息位置（session id + message id/seq，或 turn/step 位置）和选区偏移。优先使用会话模型的数据，不用 DOM 锚点。
2. **持久化可选的引用来源元数据。** 给 `DraftQuote` 和 QuoteNode 的序列化增加可选的 source 字段，并在草稿 schema 中允许它。旧草稿没有这个字段仍可正常使用。发给模型的 Markdown 必须保持原样，只包含 blockquote 文本；来源只是 UI 元数据。
3. **让引用可激活。** 给 `QuoteNode` / `QuotePreview` 增加 `onActivate` 回调（以及键盘可访问的角色/控件）。保留 composer 里原有的删除按钮，两者互相独立。
4. **通过会话层定位原文。** DSH 0.3.0-rc.3 已经有 `ConversationViewRequest` 和 `ConversationFocusMap`，可以定位 `tool-call` 或 `request` 类型的实体。可以在这里增加消息或引用来源的 focus（例如 `message: { id }` 或 `quote-source`），由 ChatView 负责加载更早的历史、展开折叠内容，再滚动并高亮。
5. **测试完整闭环。** 创建引用 → 草稿序列化/恢复 → 发送 → 激活引用 → 定位并高亮原文，覆盖重复文本和原文在尚未加载的历史里的情况。

## 兼容性

来源字段是可选的，旧会话和草稿保持当前渲染。新交互只对带来源元数据的引用出现。

## 现有验证

客户端插件原型 `dsh-quote-jump`（0.1.1）在 0.2.2-rc.5 上验证了这个交互，有 18 个单元测试和一个浏览器端到端测试。它在当前页面记录选区的消息锚点，刷新后回退到文本匹配；用 CSS Custom Highlight API 只高亮被引用的文字；遇到历史分页时会等加载结束后再定位。核心在 src/core.js，DOM 适配在 src/client.js；如果原型之后公开，可以在这里补上仓库链接。

## 类似项目

- https://github.com/BangBang-03/dsh-client-ui-quote
- https://github.com/zhao-guang-ai/dsh-quote-annotate-pro
- https://github.com/Sunday2Mo/dsh-file-quote

它们的出现说明这个需求真实存在；原生来源字段和定位路径也能让它们的锚定更可靠。

## 贡献说明

我已阅读 CONTRIBUTING.md，知道目前不接受外部 Pull Request。这里先作为功能建议提出；如果团队愿意推进，上述设计可以直接拿来改。

## 待确认的问题

- 来源信息在 fork、压缩或会话分支后是否要保留？如果保留，如何重新映射？
- 激活方式应该是点击整个引用预览，还是增加一个单独的小控件？
- 定位后的高亮应该是整条消息，还是精确的选区范围？
