<!-- SESSION_HANDOFF:START -->

## 开工前必读

读 `docs/STATUS.md`（当前状态、验收证据、下一步、未决问题）和 `docs/DECISIONS.md`（理由与被否方案）。动手前先复述：项目是什么、硬约束、当前状态、下一步。缺口先问用户并补文档，不要猜。

## 项目定位

dsh-quote-jump 是给 DeepSeek Harness (DSH) 的社区客户端插件：点击输入框里的引用，跳回来源消息并只高亮被引用的文字。

两条线并行：A 是独立发布（GitHub / npm / 社区目录：dsh-plugin.org 已通过待扫描；awesome-dsh-plugin PR #24247 待合并，合入后进入 dsh-market）；B 是上游原生提案（GitHub Discussions #15908；官方仓库关闭 Issues，目前不接受外部 PR）。

新学习插件项目已另起在 `G:\pugin-creat\dsh-study-frame`（其状态看该项目自己的 `docs/STATUS.md`）；本仓库保持冻结，仅做市场/文档更新或用户明确要求的修复。

## 硬约束

- 只处理输入框引用（composer quotes）；不改引用节点结构，不改发送给模型的文本。
- 运行时零依赖，不发起网络请求、不写 storage、不收集遥测。匹配内核 `src/core.js`，浏览器适配 `src/client.js`，宿主入口 `src/index.js`（no-op）；`lib/` 是构建产物，不手改。
- 兼容范围当前是 `engines.dsh >=0.2.2-rc.5 <0.3.0`，只在 DSH 0.2.2-rc.5 Windows Web 实测。放宽到 0.3.x 前必须先跑 E2E，并先经用户确认。
- 发布用 `npm publish`（需用户完成 2FA）。`publish.yml` 当前是 `workflow_dispatch`-only；未经用户确认不要改回 tag 自动发布。
- `README.md` 与 `README.zh-CN.md` 保持同步；dsh-plugin.org 要求两处都保留英文/中文 listing 授权声明。
- DSH 官方没有官方插件市场/官方索引；官方仅提供插件管理器和实验性自定义索引（无默认索引）。`dsh-plugin.org`、`awesome-dsh-plugin`、`dsh-market`、`dshmarket.com` 都是社区项目，不等于官方收录。
- 改 `~/.dsh` 前必须备份；桌面 profile 由 Electron 独占，不能用 CLI 改。
- 不把真实会话内容写进测试、截图或公开文档；不要在有重要未发送草稿的会话里跑 E2E。

## 命令

- 安装依赖：`npm install`
- 构建 + Node/jsdom 测试（当前应 18/18）：`npm test`
- 浏览器 E2E（真实 DSH Web）：`node test/e2e.mjs "<dsh web url>" "<会话标题文本>"`；会创建/删除引用，需 Edge/Chromium。
- 安装验收：用内置 DSH 0.2.2-rc.5 CLI 和临时 `DSH_HOME` 执行 `plugin --profile test add dsh-quote-jump@0.1.1`，完整命令在 `docs/STATUS.md`。
- 市场状态查询：`gh issue view 1171 --repo dshplugin/dsh-plugin-hub --json state,stateReason,closedAt`；`gh pr view 24247 --repo awesome-dsh-plugin/awesome-dsh-plugin --json state,mergeable,statusCheckRollup`；`gh pr checks 24247 --repo awesome-dsh-plugin/awesome-dsh-plugin`。

## 已知的坑

- 引用只带文本。刷新/恢复草稿后来源记录丢失，只能按文本 + 上下文匹配，重复文本可能选错。
- 精确高亮依赖 CSS Custom Highlight API；无法映射或 API 不可用时退回整条消息闪烁 + toast。
- 跳转有 4.5 秒重试，历史加载中会等待；用户滚动/点击/键盘输入会取消。
- DOM 选择器（如 `[data-composer-quote]`、`[data-chat-anchor-key]`）与 DSH 版本相关；升级 DSH 后先跑 E2E。
- awesome-dsh-plugin 是“一个条目一个 YAML”的模式：PR 只加 `data/plugins/<owner>__<repo>.yml`，不要手改生成的两个 README；PR 有仓库满 1 天、`dsh.bundle`、`dsh-plugin` topic 门禁。dsh-market 仓库只是市场 App，不是目录，不要给它提条目 PR。

<!-- SESSION_HANDOFF:END -->
