# 开发与兼容性说明

> 面向维护者在当前 DSH 环境中安装、调试、更新本插件时的记录。
> 当前运行时代码版本：`1.8.2`（2026-12-25）；插件显示名「大肥鱼小窝 / Dafeiyu Nook」，技术包名与仓库名仍为 `dsh-fatfish-tank`。

English summary: this document records the development environment, the failures observed while building and publishing, and the known compatibility limits of `dsh-fatfish-tank`. It is not an end-user install guide.

## 1. 环境

| 项 | 观察值 |
| --- | --- |
| 操作系统 | Windows 11 专业版 10.0.26300（Build 26300），x64 |
| DSH | `0.3.0-rc.2`，`desktop` profile |
| DSH 内置 Electron | Electron `44.11.5` / Chromium `152.0.7977.169` / Node `24.22.3` / V8 `15.2.124.45` |
| 终端 | Windows PowerShell `5.1.26100.9818` |
| git / gh | **本机均未安装**；提交与发布走 GitHub REST API（Git Data API） |
| 辅助工具 | DSH 自带 Python `3.12.14` + Pillow `12.3.0`；本机 Edge headless 仅用于离线检查 SVG/图标 |
| 验证工具 | DSH `cordis_inspect`、`plugin_manager`；Windows 窗口截图与脚本化鼠标点击 |
| 插件安装 | `plugin_manager install_bundle` 安装本地目录 link；profile 中的 `@local/dsh-fatfish-tank` 是指向工作区的 junction |
| 注册位置 | `conversation.composer.dock`，`id: fatfish-tank`，`order: 3`，`scope: session` |

插件没有构建步骤：`client.js` 是浏览器直接加载的原始模块，依赖 React（由宿主模块表提供），样式内嵌为 CSS 字符串，图片/视频内嵌为 base64 data URI。

## 2. 运行时结构与依赖

- Host 半：`index.js` 为空 `apply()`；`cordis.patch.yml` 插入 `fatfish-tank` 行。
- Client 半：`client.js` 通过 `window.__ModuleLoader__.load({ id: '@local/dsh-fatfish-tank', factory })` 注册；依赖 `slots`、`locale`、`uiSession`、`uiSession.sessionStatus`。
- 会话状态：通过 `useSessionStatus` 读取当前 session 的 `running` / `pendingInteraction` / `completionUnread` / `completionFailed`：
  - `running === true` 且未等待输入 → `work`（敲代码 WebM 循环）
  - `pendingInteraction != null` → `wait`（静止）
  - 其余且 `completionUnread && completionFailed` → `error`（「大肥鱼翻车了」，抖动一次）
  - 其余 → `idle`（静止立绘加 CSS 漂游）；空闲 90 秒后进入 `sleep`（播一次 `sleepy_yawn`，随后缓慢呼吸）
  - 安静模式 → `quiet`（所有动画停止；由右键菜单开启，默认 1 小时）
  - `running` 从 true 变 false 时：未失败 → 「收工」语录 + 开心跳；失败 → 「翻车」语录
- 本地存储：`localStorage['dsh-fatfish-tank.feed.v1'] = {"date":"YYYY-MM-DD","count":N}`；安静到期时间戳在 `dsh-fatfish-tank.quiet.v1`；只存本机浏览器；无网络请求。
- 资源内嵌：
  - 静止立绘 `assets/dafeiyu-front.png`（229×306 RGBA，122,598 bytes）→ `ART_DATA_URI`
  - 动作 `assets/animations/{happy_hop,eating_rice,coding,sleepy_yawn}.webm`（透明 WebM）→ `ACTION_HOP/ACTION_EAT/ACTION_CODE/ACTION_YAWN`
  - 因此当前 `client.js` 约 2.5 MB；HMR/重载会重新传输整个模块。

## 3. 不兼容范围与限制（重要）

1. **DSH 版本与 API**
   - 只在 `0.3.0-rc.2` 的 `desktop` profile 实测；未声明 `engines.dsh`。
   - 依赖 `conversation.composer.dock` slot、`useSessionStatus` hook（`uiSession.sessionStatus`）与 `dsh.client` 加载协议。若未来 DSH 改名/移除这些接口，插件会加载失败或无法渲染。
   - profile 中没有 `dsh-client-ui-session-status` 等基础 Client 包时不会工作（`dsh.client.inject` 已列出所需包）。
2. **浏览器与视频**
   - 透明动作用 VP9 alpha WebM；需要 Chromium 系或 Firefox 的透明视频支持。当前只在 DSH Desktop（Electron 44/Chromium 152）实测。
   - **Safari 不识别 alpha WebM**；插件在挂载时用 `video.canPlayType('video/webm; codecs="vp9"')` 探测，不支持时直接显示静态 PNG，不会去渲染黑底视频。仍没有 HEVC `.mov` 备用素材。
   - 视频自动播放依赖 `muted` + `autoPlay` + `playsInline`。若 data URI 视频抛错，会走静态 PNG（`videoBroken`）；页面隐藏（`document.hidden`）时不渲染视频。自动播放被静默拒绝时没有单独的检测，超时后动作状态会自动还原。
   - `prefers-reduced-motion: reduce` 时视频动作禁用（`matchMedia`），仅保留静态立绘；此路径已实现，但未在真实系统开关下逐项验证。
3. **布局**
   - 插件根宽度固定约 322 px：宠物区 96 px + 文本区 132 px + 投喂按钮 78 px + 两个 8 px 间距。
   - 文本区固定 132×30 px（两行、12 px 字号），超出自动省略；所有当前语录用两行以内，但新增长文案需自行缩短或调整宽度。
   - 在很窄的视口（约 ≤ 390 px，旁边还挤着宿主其他胶囊）可能与宿主元素一起溢出；本插件没有做响应式折叠。
   - 文本无边框/背景；宠物区也无外框。`overflow: visible` 是为开心的跳跃动作留出的：动作视频显示框为 123×69 px，`bottom: -6px`，比 96×54 px 的宠物容器高。改动这些数字前先重新量角色可见高度。
   - 右键菜单用 `createPortal` 挂到 `document.body`：`.composerSeat` 的 `will-change: transform` 会让其内部 `position: fixed` 相对输入框区域定位，导致菜单跑到窗口右下角。菜单以鱼按钮的矩形为锚点，优先开在鱼上方，空间不足时开在下方，并限制在视口内；不参与布局，不影响 dock 高度。
4. **授权不兼容**
   - 代码是 MIT；角色「大肥鱼/鲸鱼娘」以及立绘/动作资产按 **CC BY-NC-SA 4.0** 使用（署名、非商业、相同方式共享）。
   - 不能把插件的整体（含角色资产）重新声明为纯 MIT，也不能商用；商业使用需要另行获得角色权利人的许可。详见 `THIRD_PARTY_NOTICES.md`。
   - 静态立绘与动作来源分别是 `RYANFFY/deepseek-dafeiyu-pet` 与 `luweiyabo/dsh-whale-pet`；角色原型为社区共创非官方形象。
5. **其他**
   - 投喂计数上限 9999；按钮宽度 78 px，支持到 4 位数字。
   - 跨午夜的重置在 `readFeed()` / focus / visibility / storage 同步里处理，但没有在真实午夜边界测试。
   - 多标签页通过 `storage` 事件同步；跨浏览器/设备不同步。
   - 没有设置 `engines.dsh`，因此新版本 DSH 不会在安装阶段按版本范围拦截，只会在加载/运行时暴露问题。
   - 空闲计时从 `baseMood` 变为 `idle`（或用户交互）开始算 90 秒；用户点击、投喂、切会话会重置计时。`work`/`wait`/`error` 期间不会打盹。
   - 安静模式只存本机浏览器；清理 `dsh-fatfish-tank.quiet.v1` 或等到期即可恢复。

## 4. 开发过程中遇到的报错与原因

| 现象 | 根因 | 处理 / 位置 |
| --- | --- | --- |
| `plugin_manager` 的 `set_plugin` 传 `fatfish-tank` 返回 `unknown-plugin` | 该参数需要**插件 entryId**，不是 patch row id | 改用 `include:fatfish-tank` |
| 空仓库上 `POST /repos/.../git/blobs` 返回 **409 "Git Repository is empty."** | GitHub 的 Git Data API 不能在没有任何 commit 的仓库里先建 blob | 先用 Contents API `PUT /contents/README.md` 建初始 commit；再建 blobs → tree → commit → refs |
| Node `fetch` 读取 `raw.githubusercontent.com` 偶发超时（`UND_ERR_CONNECT_TIMEOUT`） | 该环境的 raw CDN 连通性不稳定 | 用 `api.github.com/repos/.../git/blobs` 取 base64 内容；或 PowerShell `Invoke-RestMethod` |
| 本机无 `git` / `gh`，无法按常规 `git push` | 环境未安装 | 用 GitHub API 或 DSH 插件包链接更新；`plugin_manager` 安装本地目录 |
| 普通 Node/工具读不到 ASAR 内的 DSH 文档/包 | `app.asar` 只有 Electron 运行时能透明读取 | 用 `ELECTRON_RUN_AS_NODE=1` 启动 `DSH_NODE_EXECUTABLE`，或使用 Host 文件读取工具 |
| PowerShell 5.1 `Get-Content`/`ConvertFrom-Json` 解析中文 JSON 失败或出现乱码 | 默认编码不是 UTF-8 | 用 `[IO.File]::ReadAllText(path, [Text.Encoding]::UTF8)` 或 Node `fs.readFileSync(..., 'utf8')`；写脚本不要依赖 `Set-Content` 默认编码 |
| 修改本地 link 包后页面仍显示旧立绘/旧样式 | Client 模块 HMR / 缓存 / 宿主未重组 | 调用 `plugin_manager set_plugin`（entryId `include:fatfish-tank`）；仍不对则刷新页面；必要时重新加载插件行 |
| 插件管理器的操作日志 `version` 长期显示 `1.0.0` | 本机观察到的记录/缓存行为；本地 link 包的版本递增后该字段未同步 | 不要用 operation log 的 version 判断源代码版本；以 `package.json`、`set_plugin` 的 `application: applied` 和实际 UI 为准。当前 `package.json` 是 `1.8.2` |
| 手绘 Q 版和抖音/GitHub 参考图不一致 | 最初用了网页摘要和同人封面，不是社区角色标准立绘 | 1.3.0 前重画；1.4.0 直接改用开源项目正面立绘；相关来源/授权见 `THIRD_PARTY_NOTICES.md` |
| 静态 PNG 和动作 WebM 的角色在界面上忽大忽小 | WebM 帧是 640×360，角色在帧内只占约 72–73% 高度（取自 220×124 预览 GIF 的 alpha bbox，中位 89–91 px）；最初视频框 89×50，角色只有约 36 px | 视频显示框改为 123×69 px，并对齐底部（`bottom: -6px`）；角色可见高度约 50 px，与静态立绘（306→50 px）一致 |
| 开心跳动作顶部被裁 | `.dsh-ft-tank` 原为 `overflow: hidden`；跳跃时角色高于 54 px 容器 | 改为 `overflow: visible`，保留底部对齐（`bottom: -6px`） |
| 切换状态/语录时文字区、宠物、投喂按钮左右移动 | `.dsh-ft-text` 曾是 `flex: 0 1 118px; min-width: 48px`，会随可用空间收缩；行数变化也会影响观感 | 固定文本区 132×30、`flex: 0 0 132px`、两行 clamp；根 `flex: none`；投喂按钮固定 78 px |
| 最初鱼缸边框/底色可见，角色看起来像被框住 | `.dsh-ft-tank` 带 border/background/radius | 1.6.0 改为透明、无边框、96 px 宠物区；预览图同步去掉鱼缸 |
| 从百度/Douyin 等抓参考图时出现 403/空页面/超时 | 站点防盗链、需要 JS 或有流量限制；Douyin 分享页需移动 UA，fisharchive 超时 | 只用于设计取源，不影响运行时；优先使用 GitHub 的参考图集/官方授权仓库 |
| Node `-e` 同时使用 `require` 和顶层 `await` 报错 `ERR_AMBIGUOUS_MODULE_SYNTAX` | Node 无法判断模块类型 | 用 `.mjs` 文件 + `import`，或把 `await` 包进 async 函数 |

## 5. 已做的验证

- `node --check client.js` 通过；`package.json` 与两个 locale JSON 可解析，中英 key 集合一致。
- 静态图 229×306 RGBA、256×256 图标 RGBA；`docs/preview.svg` 为合法 640×300 SVG，无脚本/文本/外部资源，内嵌 PNG 与 `assets/dafeiyu-front.png` 字节一致；`client.js` 中四段 WebM base64 与 `assets/animations/*.webm` 字节一致。
- 桌面端实际加载：1.7.0 时用桌面窗口截图验证无外框、文本区 132×30 固定、静止/动作可见高度约 50 px；用脚本点击验证了「开心跳」与「吃白饭」；`Agent running` 时观察到「写代码」动作循环。
- 1.8.0：`node --check`、JSON/locale、资源内嵌一致性通过；`plugin_manager set_plugin` 返回 `application: applied`。重载后屏幕处于 Windows 锁屏（PIN 界面），未能截屏或点击验证右键菜单、安静模式与睡眠路径，这些列为运行时未验证项。
- 1.8.2：`node --check` 通过；右键菜单改走 `react-dom` portal 并按鱼按钮矩形定位，修复 `.composerSeat` 的 `will-change: transform` 造成的固定定位偏移。插件已热重载（`application: applied`），菜单实际位置待桌面端复核。
- 1.8.0 的 `npm` tarball 用 pnpm 11.28.5 在临时目录安装验证通过（文件数与版本正确）。
- GitHub 发布：每次发布后用 API 读取仓库递归树，与本地 Git blob SHA 比对，逐字节一致。
- 以上“桌面端实际加载”来自 Windows 截图/点击验证，不是浏览器自动化测试。

## 6. 未验证 / 已知风险

- 其他 DSH 版本（尤其是未来修改 slot/hook/协议时）、DSH Web 远端浏览器、Safari、Firefox、iOS/Android。
- 真实系统设置下的 `prefers-reduced-motion`、无音频自动播放被拒绝、以及更严格 CSP 下 `data:video/webm` 的行为。
- 390 px 及以下窄视口；两行以上长文案的截断效果；投喂计数到 9999；真实午夜跨天；多标签页并发写入的冲突。
- 空闲 90 秒进入睡眠的实时路径（开发时当前会话一直在 `running`，未在界面里等到完整 90 秒）；安静 1 小时自然到期；`completionFailed` 的未读失败状态在真实失败会话中的表现。
- 插件管理器列表/详情页的渲染与图标缓存（文件级验证已做，真实页面未做截图验收）。

## 7. 更新与发布流程

1. 修改本地目录（本机安装为 junction，修改文件不会自动更新正在展示的模块）。
2. 用 DSH 内置 Electron-Node 运行 `--check client.js`；解析 JSON；校验图片和 SVG。
3. 调用 `plugin_manager set_plugin`，target 用 `include:fatfish-tank`，确认返回 `application: applied`；刷新页面观察实际 UI。
4. 需要随 GitHub 发布时：无 git 时可用 GitHub REST API（Git Data API）创建 blob/tree/commit 并更新 `refs/heads/main`；空仓库先创建初始 commit；完成后读取远端 tree 比对本地 blob SHA。
5. 若修改素材或授权：同步更新 `THIRD_PARTY_NOTICES.md`、README 的素材与授权段，以及 `docs/preview.svg`/`icon.png`。
6. 生成安装包：`.tgz` 使用 npm 包布局（根为 `package/`，`package.json` 在其内），与 `SHA256SUMS.txt` 一起作为 GitHub Release 附件上传；`.tgz` 可作为 `dsh plugin add` / `plugin_manager install_bundle` 的 tarball spec。GUI 安装使用仓库 ZIP 或 GitHub Release 自动生成的 `Source code (zip)`，不再额外上传自定义 zip（避免与自动源码包重复）。

> 维护者注意：本机没有 git/gh；本文档不包含任何访问令牌。发布令牌应来自环境变量，不能写入仓库或提交历史。
