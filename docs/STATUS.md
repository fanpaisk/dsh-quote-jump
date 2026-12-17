# 状态

最后更新：2026-12-17（0.1.1 发布后的交接）

## 一句话状态

插件 0.1.1 已发布到 GitHub 和 npm，Web 端安装与核心功能可用；dsh-plugin.org 收录申请审核中；桌面端和 DSH 0.3.x 尚未实测。

当前状态与下一步以本文件为准；历史发布/市场细节分别在 [docs/RELEASE.md](RELEASE.md) 与 [docs/SUBMISSIONS.md](SUBMISSIONS.md)。

## 交付物

| 交付物 | 状态 | 验收方式 |
|---|---|---|
| 构建与 18 项 Node/jsdom 测试 | 已验收 | `npm test`：本次交接重跑 pass 18 / fail 0 |
| 浏览器 E2E（真实 DSH Web：创建引用、跳转、精确高亮、删除引用） | 历史已验证（本次交接未重跑） | `node test/e2e.mjs "<dsh web url>" "<会话标题文本>"`；上次在 DSH 0.2.2-rc.5 上通过 |
| npm 0.1.1 已发布且 latest | 已验收 | `npm view dsh-quote-jump version dist-tags`：本次重跑 version 0.1.1、latest 0.1.1 |
| npm 包可在 DSH 0.2.2-rc.5 中安装 | 已验收 | 在临时 `DSH_HOME` 中执行内置 CLI 的 `plugin --profile test add dsh-quote-jump@0.1.1`：本次重跑输出 + dsh-quote-jump 0.1.1 |
| GitHub 仓库、v0.1.1 tag 与 Release | 已验收 | `gh release view v0.1.1 --repo fanpaisk/dsh-quote-jump --json isDraft,isPrerelease,tagName`：本次重跑 isDraft=false、isPrerelease=false、tagName=v0.1.1 |
| dsh-plugin.org 收录申请 #1171 | 已提交，审核中 | `gh issue view 1171 --repo dshplugin/dsh-plugin-hub --json state,title`：本次重跑 state=OPEN；尚无收录 URL |
| 上游原生提案 B（Discussion #15908） | 已发布，等待官方回应 | 打开 [Discussion #15908](https://github.com/deepseek-ai/deepseek-harness/discussions/15908) 查看；已追加社区实现评论（comment 20480228） |
| 桌面端 Plugins 对话框安装与跳转 | 未实测 | 需要用户在本机桌面应用实测；见 UNKNOWN |
| DSH 0.3.x 兼容 | 未实测 | 需要更新的 Node 和对应 DSH 运行 E2E；见 UNKNOWN |

## 本次交接（2026-12-17）实际重跑

- `npm test` → pass 18 / fail 0。
- `npm view dsh-quote-jump version dist-tags` → version 0.1.1、latest 0.1.1。
- 隔离安装（全新临时 `DSH_HOME`，未使用真实 `~/.dsh/profiles`）：
    DSH_HOME="C:/Users/sk/AppData/Local/Temp/<fresh-dir>" ELECTRON_RUN_AS_NODE=1 "/g/deepseek/DeepSeek Harness.exe" "G:/deepseek/resources/app.asar/dsh/node_modules/@deepseek-ai/dsh/lib/bin.js" plugin --profile test add dsh-quote-jump@0.1.1
  → + dsh-quote-jump 0.1.1。
- `gh release view ...` → isDraft=false、isPrerelease=false、tagName=v0.1.1。
- `gh issue view 1171 ...` → state=OPEN。
- `git ls-remote --tags origin` → v0.1.1 指向 5999962。
- 未重跑：浏览器 E2E。原因是它需要真实 DSH Web 会话且会创建/删除引用；上次在 DSH 0.2.2-rc.5 上结果通过。重跑入口见上表，并使用用户指定的测试会话。

## 下一步

1. 检查社区市场：运行 `gh issue view 1171 --repo dshplugin/dsh-plugin-hub --json state,title,comments`，并在 https://dsh-plugin.org/plugins 搜索 dsh-quote-jump。确认收录后，把 listing URL 写入 `docs/SUBMISSIONS.md` 的 Submission 段和本文件的交付物表；等待维护者/扫描刷新即可开始。
2. 验证桌面端：请用户打开 DSH 桌面应用 → Plugins → Add plugin → 输入 dsh-quote-jump → 安装启用 → 重启；按 `README.md` 的 Install 段测试引用跳转和精确高亮。失败时把 DSH 版本与错误写入本文件“已知缺陷与限制”。前提：用户在桌面端操作；CLI 不能改桌面 profile。
3. 决定是否支持 DSH 0.3.x：先取得 Node ^24.22.3 || >=26.13.1，安装并启动 DSH 0.3.0-rc.3，然后运行上表的 `node test/e2e.mjs ...` 命令。通过后，才修改 `package.json` 的 `engines.dsh` 并发布新版本；这是方向性变更，先问用户。前提：新 Node 与对应 DSH；本机当前 Node 24.14.0，内置 DSH 0.2.2-rc.5。
4. 跟进 B：打开 Discussion #15908 查看官方回复；有官方要求时，修改 `docs/UPSTREAM_DISCUSSION.md` 或代码，并同步本文档。前提：维护者回复。

## 未决问题

- UNKNOWN：dsh-plugin.org 收录结果与 URL —— 需要 dsh-plugin.org 维护者处理 issue #1171 或下一轮自动扫描。
- UNKNOWN：桌面端 Plugins → Add plugin 安装与跳转是否可用 —— 需要用户在本机 DSH 桌面应用实测。
- UNKNOWN：DSH 0.3.x 兼容性 —— 需要有 Node ^24.22.3 || >=26.13.1 的环境并按上表命令实测。
- UNKNOWN：官方是否采纳 B 提案 —— 需要 deepseek-harness 维护者在 Discussion #15908 回应。
- UNKNOWN：是否投递其他社区索引（awesome-dsh-plugin、dsh-market）—— 需要用户决定。

## 已知缺陷与限制

- 只支持输入框引用；已发送消息中的引用块、summary 引用不可点击。
- 来源记录只在内存；刷新后退回文本 + 上下文匹配；同文本多次出现可能选错。
- 精确高亮依赖 CSS Custom Highlight API；无法映射或 API 不可用时退回整条消息闪烁 + toast。
- DOM 选择器依赖 DSH 版本；升级 DSH 后需要跑 E2E。
- 桌面端 Plugins 对话框安装尚未验证；DSH 0.3.x 目前被 engines 范围排除。
- npm 版本列表保留 0.0.0-stage 占位（staged publishing 残留）；latest 是 0.1.1，不要安装或发布该占位。
- 自动发布未启用：`publish.yml` 为 manual-only，`NPM_TOKEN` 未配置。

## 本地环境

- 项目根：G:/pugin-creat/dsh-quote-jump
- 本机 PATH 上的 `dsh` 是 0.2.1-rc.2，会因版本范围拒绝本插件；隔离安装测试使用内置 DSH 0.2.2-rc.5 CLI（路径见上）。
- 本机 Web profile 仍 link 到源码；桌面 profile 未改。GitHub CLI 已安装并登录；npm 登录可用，发布需要用户交互式 2FA。
