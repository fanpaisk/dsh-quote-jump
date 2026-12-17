# dsh-quote-jump

点击输入框里的引用块，跳回这段文字来自的那条消息。

状态：0.1.1，[已发布到 npm](https://www.npmjs.com/package/dsh-quote-jump)。已在 DSH 0.2.2-rc.5 的 Web profile 上实测。

上游原生实现提案：[DSH Discussions #15908](https://github.com/deepseek-ai/deepseek-harness/discussions/15908)。

## 它做什么

DSH 可以在消息里划选文字，再点“引用文本”，把选中的内容变成输入框里的一个引用块。这个插件会记住这段文字来自哪条消息，并让输入框里的引用块可以点击：

1. 在一条聊天消息里选中文字。
2. 点 **引用文本**（文字随 DSH 界面语言变化）。
3. 之后在输入框里点击这条引用。
4. 原文所在消息滚动到可见位置，并且只高亮被引用的那段文字。

如果当前页面没有来源记录（例如刷新后草稿被恢复），插件会退化为“规范化文字 + 上下文”匹配，并用一条提示告诉你这次是文字匹配。

发给模型的引用内容和发送流程都不变。插件没有运行时依赖，不发起网络请求，不保存对话内容。

## 环境要求

- DSH >= 0.2.2-rc.5 且 < 0.3.0。DSH 0.2.1-rc.2 还没有消息引用功能。
- Web UI profile 或桌面端。已用 `dsh --profile web` 实测；桌面端使用同一套客户端，但首次安装后需要重启应用。
- Node.js >= 20，仅用于开发与测试。

## 安装

Web profile，从 npm 安装：

    dsh plugin --profile web add dsh-quote-jump

桌面端：打开 **插件 → 添加插件**，输入包名，安装并启用，然后退出并重新打开应用。桌面端 profile 由 Electron 应用独占管理，dsh CLI 会拒绝修改它。

新增或删除包都需要重启对应 profile 或应用。已经加载的客户端插件改代码可以热更新，但首次安装不行。

Web profile，从源码安装：

    dsh plugin --profile web add github:fanpaisk/dsh-quote-jump

Web profile，本地开发时：

    dsh plugin --profile web add "link:/absolute/path/to/dsh-quote-jump"

桌面端也可以通过 **插件 → 添加插件** 输入本目录的绝对路径来安装本地版本（底层插件管理器接受绝对本地目录；如果弹窗不接受，就等发布后用包名安装）。

## 已知限制

- 只有输入框里的引用块可点。已经发送出去的消息里的引用块，以及其他插件用“摘要（label/title/body）”而不是原文创建的引用，不支持。
- 来源记录只存在当前页面的内存里。刷新后恢复的草稿只能走文字 + 上下文匹配；同一段文字出现在多条消息里时，可能选错那一条。
- 精确高亮依赖 CSS Custom Highlight API。如果界面不支持这个 API，或者引用的文字无法映射回渲染后的 DOM，插件会退回为整条原文消息描边，并弹出提示。
- 原文消息必须已经在当前渲染出的消息里。还没加载的历史或未展开的折叠块里的内容滚不到；这时会弹出“未找到”的提示。
- 集成依赖 DSH 0.2.2-rc.5 的 DOM 标记（列表见 docs/ARCHITECTURE.md）。DSH 界面改动后可能需要更新选择器。
- 跨多个文本来源的划选不是 DSH 支持的引用，插件会忽略。

## 兼容性

见 package.json 的 engines。因为集成依赖 DOM，支持范围故意收窄。

截至 2026-12-17，npm 上最新 DSH 是 0.3.0-rc.3。它和引用相关的源码仍有同样的 DOM 标记，也仍没有原生的引用来源信息，但本次没有做运行时验证：这台机器只有 DSH 0.2.2-rc.5 和 Node 24.14.0，而 0.3.0 CLI 要求 Node ^24.22.3 或 >=26.13.1。验证前把 0.3.x 视作不支持。如果你在别的 DSH 版本上测试，欢迎带上版本号提 issue。

## 体积与资源占用

0.1.1 的发布包有 14 个文件：npm 压缩包约 22.8 kB，解压后约 63.5 kB。运行时依赖为空，浏览器代码只有一个未压缩的 JS 文件，约 25 kB。

本地目录看起来有 40 多 MB，是因为 jsdom 和 playwright-core 只用于测试，合计约 42 MB；安装插件的用户不会安装它们。仓库的 .git 不到 0.5 MB，node_modules 已被忽略。

运行时插件只做这些：

- 在 document 上监听 selectionchange、pointerdown、click；
- 监视 DOM 变化，但只有输入框里的引用出现或变化时才安排扫描；消息流式输出等其他 DOM 变化不会扫描；
- 只在划词引用或点击引用时读取选中的或可见的文字；
- 内存中最多保留 8 条最近的选区记录；
- 滚动和高亮计时器只在一次跳转期间运行，用户一操作或插件卸载就取消。

没有轮询、Worker、网络请求、本地存储、遥测、模型调用，也没有运行时构建步骤。

## 隐私

全部工作在浏览器里完成。插件读取当前选区和可见消息文字，最多保留当前页面的 8 条最近选区记录，30 秒后丢弃。它不写任何存储，不发网络请求，只临时注册一个 CSS 自定义高亮（无法精确映射时改为临时描边属性），并临时显示提示。

## 架构与决策

- docs/ARCHITECTURE.md：分层、DOM 契约、匹配规则、滚动行为。
- docs/UPSTREAM.md：官方原生实现应该怎么做。
- docs/DECISIONS.md：设计决策与同类项目。
- docs/STATUS.md：当前状态、验收证据、下一步与未决问题。
- docs/RELEASE.md：0.1.1 历史发布记录与产物。
- docs/UPSTREAM_DISCUSSION.md：上游 GitHub Discussions 提案（已发布为 #15908）。
- docs/SUBMISSIONS.md：市场提交详情（dsh-plugin.org #1171）。

## 开发

    npm install
    npm test
    npm run build

`npm test` 会构建 lib/client.js，运行纯匹配测试、jsdom 适配层测试和 bundle 冒烟测试。

浏览器冒烟测试需要已启动的 DSH Web UI，且其中有一个包含较长消息的会话：

    node test/e2e.mjs "<dsh web url>" "<会话标题的一段文字>"

测试会在该会话里选中文字、创建引用、把会话滚远、点击引用并确认原文可见且被引用的文字被精确高亮，最后删除这条引用。它需要支持 CSS Custom Highlight API 的浏览器（Edge 或 Chromium）。不要在未发送内容很重要的会话里运行它。默认通过 playwright-core 启动 Microsoft Edge；也可以用 PLAYWRIGHT_CHANNEL 指定其他已安装的浏览器通道。

## 市场收录

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

## 许可证

MIT
