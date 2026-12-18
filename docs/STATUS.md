# 状态

最后更新：2026-12-18（交接）

## 一句话状态

插件 0.1.1 已发布到 GitHub 和 npm（latest 0.1.1），Web 与桌面端可用；社区目录 dsh-plugin.org 收录 #1171 已通过（CLOSED/COMPLETED，待下一轮扫描上线）；awesome-dsh-plugin 的收录 PR #24247 已提交（OPEN/MERGEABLE，CI 排队中），合入后进入 dsh-market。DSH 没有官方插件市场/官方索引；DSH 0.3.x 暂缓。新学习插件项目另起在 `G:\pugin-creat\dsh-study-frame`。

当前状态与下一步以本文件为准；历史发布细节在 [docs/RELEASE.md](RELEASE.md)，市场提交记录在 [docs/SUBMISSIONS.md](SUBMISSIONS.md)。

## 交付物

| 交付物 | 状态 | 验收方式 |
|---|---|---|
| 构建与 18 项 Node/jsdom 测试 | 已验收（本次交接重跑） | `npm test` → `tests 18 / pass 18 / fail 0`（2026-12-18 交接重跑） |
| npm 0.1.1 已发布且 latest | 已验收（本次交接重跑） | `npm view dsh-quote-jump version dist-tags` → `version = '0.1.1'`、`latest: '0.1.1'` |
| GitHub 仓库、v0.1.1 tag 与 Release | 已验收（本次交接重跑） | `gh release view v0.1.1 --repo fanpaisk/dsh-quote-jump --json isDraft,isPrerelease,tagName` → `isDraft=false, isPrerelease=false, tagName=v0.1.1` |
| 浏览器 E2E（真实 DSH Web：创建引用、跳转、精确高亮、删除引用） | 历史已验证（本次交接未重跑） | `node test/e2e.mjs "<dsh web url>" "<会话标题文本>"`；上次在 DSH 0.2.2-rc.5 上通过 |
| npm 包可在 DSH 0.2.2-rc.5 中安装 | 历史已验证（本次交接未重跑） | 临时 `DSH_HOME` 中执行内置 CLI `plugin --profile test add dsh-quote-jump@0.1.1` → `+ dsh-quote-jump 0.1.1`；命令见 docs/RELEASE.md |
| dsh-plugin.org 收录 #1171 | 已通过（社区目录），待扫描上线 | `gh issue view 1171 --repo dshplugin/dsh-plugin-hub --json state,stateReason,closedAt` → `CLOSED` / `COMPLETED` / `2026-12-18T06:20:16Z`；维护者评论称符合收录条件、下一轮定时扫描进入目录；交接时站点搜索仍无结果（尚无 listing URL） |
| awesome-dsh-plugin 收录 PR #24247 | 已提交，审核/CI 中 | `gh pr view 24247 --repo awesome-dsh-plugin/awesome-dsh-plugin --json state,mergeable,statusCheckRollup` → `OPEN` / `MERGEABLE`；`gh pr checks` → `check pending`；PR 只新增 `data/plugins/fanpaisk__dsh-quote-jump.yml` |
| 上游原生提案 B（Discussion #15908） | 已发布，等待官方回应 | 打开 [Discussion #15908](https://github.com/deepseek-ai/deepseek-harness/discussions/15908)；已追加社区实现评论 20480228 |
| 桌面端 Plugins 对话框安装与跳转 | 已由用户实测确认（历史，本次交接未重跑） | 用户于 2026-12-17 确认本机桌面端测试通过、无问题 |
| DSH 0.3.x 兼容 | 暂缓（用户决定暂不处理） | 如后续启用，需要更新的 Node 和对应 DSH 跑 E2E；见 UNKNOWN |

## 本次交接（2026-12-18）实际重跑

- `npm test` → `tests 18 / pass 18 / fail 0`（2026-12-18）。
- `npm view dsh-quote-jump version dist-tags` → `version = '0.1.1'`、`dist-tags = { latest: '0.1.1' }`。
- `gh release view v0.1.1 --repo fanpaisk/dsh-quote-jump --json isDraft,isPrerelease,tagName` → `isDraft=false, isPrerelease=false, tagName=v0.1.1`。
- `gh issue view 1171 --repo dshplugin/dsh-plugin-hub --json state,stateReason,closedAt` → `CLOSED`、`COMPLETED`、`2026-12-18T06:20:16Z`；评论说明 README 已含收录声明、符合条件，下一轮定时扫描进入目录，并展示在 https://dsh-plugin.org；交接时搜索 `https://dsh-plugin.org/plugins?q=dsh-quote-jump` 暂无结果（扫描未到）。
- `gh pr view 24247 --repo awesome-dsh-plugin/awesome-dsh-plugin` → `OPEN`、`MERGEABLE`、check `QUEUED`；`gh pr checks 24247 ...` → `check pending`（交接时 2026-12-18T06:59Z 仍排队）。
- `git -C G:/pugin-creat/dsh-quote-jump status -sb` → 交接编辑前有 `M docs/DECISIONS.md`、`M docs/STATUS.md`（已随本次交接提交）。
- 未重跑：浏览器 E2E、隔离 npm 安装、桌面端操作；已有历史验收记录，入口见上表。

## 下一步

1. **跟进 awesome-dsh-plugin PR #24247**（落点：GitHub PR；命令 `gh pr checks 24247 --repo awesome-dsh-plugin/awesome-dsh-plugin` 和 `gh pr view 24247 --repo awesome-dsh-plugin/awesome-dsh-plugin --json state,mergeable,statusCheckRollup,labels`）：等 CI 变成通过或出现报错；若 CI 失败或维护者打 `held: author`，在分支 `fanpaisk:awesome-dsh-plugin:add-dsh-quote-jump` 上修同一文件的格式/内容，推送后留一条说明评论；合并后确认 awesome-dsh-plugin / dsh-market（dshmarket.com）收录并把 URL 写进 docs/SUBMISSIONS.md 与本文件。
2. **跟进 dsh-plugin.org 下一轮扫描**：用 `gh issue view 1171 --repo dshplugin/dsh-plugin-hub --json state,stateReason,comments` 和 `https://dsh-plugin.org/plugins` 搜索 `dsh-quote-jump`；出现 listing 后把 URL 写入 docs/SUBMISSIONS.md 与本文件交付物表。
3. **跟进上游 B**：打开 Discussion #15908 查看官方回复；有要求时再改代码/文档并同步本文件。
4. **新项目**：学习插件项目在独立仓库 `G:\pugin-creat\dsh-study-frame`，其状态与下一步看该仓库的 `docs/STATUS.md`；本仓库 `dsh-quote-jump` 冻结，仅做市场/文档更新或用户明确要求的修复。
5. 若要发布新版本：先与用户确认，`npm publish` 需用户交互式 2FA；`publish.yml` 保持 manual-only；DSH 0.3.x 仍暂缓。

## 未决问题

- `UNKNOWN`：awesome-dsh-plugin PR #24247 的 CI 结果、维护者审核结果与合并时间 —— 需要 CI 运行和仓库维护者处理（入口见上）。
- `UNKNOWN`：dsh-plugin.org 下一轮定时扫描后的 listing URL 与时间 —— 需要 dsh-plugin.org 定时扫描/维护者处理。
- `UNKNOWN`：官方是否采纳 B 提案 —— 需要 deepseek-harness 维护者在 Discussion #15908 回应。
- 已解决：DSH 官方没有官方插件市场/官方索引；官方仅提供插件管理器与实验性自定义索引（无默认索引）。最大的社区目录是 awesome-dsh-plugin（26,816★），其目录供 dsh-market（15,000★，dshmarket.com）使用；dsh-plugin.org 为 610★。已投递 dsh-plugin.org 与 awesome-dsh-plugin。
- 已暂缓：DSH 0.3.x 兼容性 —— 用户 2026-12-17 决定暂不处理；`engines.dsh` 维持 `>=0.2.2-rc.5 <0.3.0`。

## 已知缺陷与限制

- 只支持输入框引用；已发送消息中的引用块、summary 引用不可点击。
- 来源记录只在内存；刷新后退回文本 + 上下文匹配；同文本多次出现可能选错。
- 精确高亮依赖 CSS Custom Highlight API；无法映射或 API 不可用时退回整条消息闪烁 + toast。
- DOM 选择器依赖 DSH 版本；升级 DSH 后需要跑 E2E。
- 桌面端已由用户实测通过；DSH 0.3.x 目前被 engines 范围排除，用户决定暂不处理。
- npm 版本列表保留 0.0.0-stage 占位（staged publishing 残留）；latest 是 0.1.1，不要安装或发布该占位。
- 自动发布未启用：`publish.yml` 为 manual-only，`NPM_TOKEN` 未配置。

## 本地环境

- 项目根：`G:/pugin-creat/dsh-quote-jump`
- 本机 PATH 上的 `dsh` 是 0.2.1-rc.2，会因版本范围拒绝本插件；隔离安装测试使用内置 DSH 0.2.2-rc.5 CLI。
- 本机 Web profile link 到源码；桌面 profile 未改。GitHub CLI 已登录；npm 登录可用，发布需要用户交互式 2FA。
- 新项目 `dsh-study-frame` 在 `G:/pugin-creat/dsh-study-frame`（独立 git 仓库，另有自己的交接文档）。
- awesome-dsh-plugin fork：`fanpaisk/awesome-dsh-plugin`，分支 `add-dsh-quote-jump`。
