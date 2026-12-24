# 大肥鱼小窝 · dsh-fatfish-tank

> 给 DeepSeek Harness 的输入框下方养一条会看会话脸色的蓝色大肥鱼。

![大肥鱼预览（无外框）](docs/preview.svg)

`@local/dsh-fatfish-tank`（显示名 **大肥鱼小窝 / Dafeiyu Nook**；包名和仓库名保留旧标识以兼容已安装的环境）是一个 DeepSeek Harness 客户端插件：在输入框下方的 composer dock 里放一只 Q 版「大肥鱼」，**没有外框，直接悬浮**。立绘使用社区开源桌宠 [RYANFFY/deepseek-dafeiyu-pet](https://github.com/RYANFFY/deepseek-dafeiyu-pet) 的正面图：深蓝长卷发、头顶卷卷的呆毛、白色荷叶边女仆头饰、两侧蓝色蝴蝶结、鲸鱼鳍耳和鲸尾，穿深蓝女仆装与白围裙，围裙上有小蓝鲸。角色「大肥鱼 / 鲸鱼娘」是社区共创形象，按 CC BY-NC-SA 4.0 授权，不是 DeepSeek 官方素材（详见下方「素材与授权」）。它会跟着当前会话状态动，可以被戳、被投喂，还会记住今天的喂饭次数。

## 它做什么

- **跟着状态动**
  - Agent 正在干活 → 在输入框下方敲代码（透明 WebM 动作），文字变成「大肥鱼在加班」
  - 有交互等你回话 → 停在原地，文字变成「大肥鱼在等你」
  - 空闲 → 慢慢游动、摸鱼；空闲超过 90 秒 → 打盹（播一次哈欠动作，之后轻轻呼吸）
  - 任务结束 → 冒一句「收工啦，今天也辛苦啦。」；未读的失败 → 显示「大肥鱼翻车了」并抖一下
- **真动作**：点它会开心跳一下，点「投喂」会播放吃白饭动画；动作素材来自 [luweiyabo/dsh-whale-pet](https://github.com/luweiyabo/dsh-whale-pet) 的透明 WebM。
- **可交互**：点大肥鱼任意位置 → 爱心 + 开心跳 + 随机碎碎念；点「投喂」→ 吃白饭 + 今日投喂次数 +1，鱼稍微长胖一点。
- **固定文字区**：状态/语录显示在一小块固定的透明文字区（约 132×30、最多两行）；语录按这个尺寸控制字数，超出两行自动省略，切换文案不会让旁边的大肥鱼或按钮移动，也不显示文字框背景。
- **右键菜单**：在鱼身上右键 → 安静 1 小时 / 取消安静、重置今日投喂；安静时动作全部暂停，安静状态记在 `localStorage`，到点自动恢复。
- **省资源**：页面隐藏时视频自动暂停；浏览器不支持透明 WebM（例如 Safari）时退回静态立绘，不会显示黑底视频。
- **大肥鱼本鱼**：社区共创的深蓝长卷发、白围裙和蓝蝴蝶结的鲸鱼娘；摸一摸会冒出一句「我就是那条蓝色大肥鱼」之类的碎碎念。
- **成长称号**：0–3 次「小肥鱼」，4–9 次「圆滚滚」，10 次起「大肥鱼本鱼」；升阶时鱼会播报。
- **彩蛋**：连续快速戳 7 下（每次间隔小于约 1.3 秒）→ 金色传说。
- **本地化与主题**：中文 / English；界面颜色全部走 `--dsw-alias-*` 主题 token，跟随明暗主题。
- **可访问性**：整只大肥鱼所在的透明区域是一个按钮，有键盘焦点环；状态文字是 `role="status"` live region；支持 `prefers-reduced-motion`。

## 安装

需要 DeepSeek Harness Web / Desktop（带 Client slot 的版本；本插件在 `0.3.0-rc.2` 的 desktop profile 上验证过）。

### 方式 A：GitHub Release 安装包

Release 只附一个安装包和校验文件（最新版本见 [Releases](https://github.com/DingZhen159/dsh-fatfish-tank/releases/latest)）：

- `dsh-fatfish-tank-1.8.0.tgz`：npm 包格式，可以直接用 CLI 从 URL 安装：

  ```powershell
  dsh plugin --profile desktop add "https://github.com/DingZhen159/dsh-fatfish-tank/releases/download/v1.8.0/dsh-fatfish-tank-1.8.0.tgz"
  ```

- `SHA256SUMS.txt`：安装包的 SHA-256 校验值。

想用 GUI 安装的话，用**方式 B**，或者下载 Release 页面里 GitHub 自动生成的 `Source code (zip)`；解压后在 **设置 → 插件 → 添加插件** 选择目录即可。GitHub 的 `Source code (zip/tar.gz)` 是每个 Release 自动附带的源码归档，所以不再另外上传一份 zip 安装包。

### 方式 B：本地源码目录安装

1. 下载本仓库（`Code` → `Download ZIP`）并解压，或用 git clone。
2. 在 DSH 里打开 **设置 → 插件 → 添加插件**，选择解压出来的目录。
3. 确认插件 **大肥鱼小窝** 已启用，然后打开任意会话，输入框下方就会出现大肥鱼。

### 方式 C：用源码 tarball 地址安装（无需 git）

```powershell
dsh plugin --profile desktop add "https://codeload.github.com/DingZhen159/dsh-fatfish-tank/tar.gz/refs/heads/main"
```

把 `desktop` 换成你正在使用的 profile 名；Web 版通常是 `web`。如果本机把 `dsh` 装在固定路径，请改用那个 CLI 的完整路径。

## 说明

- 投喂次数按**本机浏览器**的本地日期记录在 `localStorage` 的 `dsh-fatfish-tank.feed.v1` 里，格式为 `{ date, count }`。它不联网、不发给任何服务器，也不会在浏览器或设备之间同步。
- 安静模式的到期时间戳记在 `localStorage` 的 `dsh-fatfish-tank.quiet.v1`，到点自动清除。
- 插件只占用 `conversation.composer.dock` 的一个 slot，不改输入框、消息列表或宿主布局。关掉插件后大肥鱼消失，已保存的投喂记录会留在浏览器里；想清除可删掉上面的 localStorage 键。
- 在极窄视口（约 390px）下，输入框下方原本就有多个状态胶囊，大肥鱼可能会和它们一起显得拥挤；常规桌面宽度下正常。
- 兼容性验证：`client.js` 语法、插件清单、图片资源、运行中 DSH 的 slot 注册（`fatfish-tank` active，order 3），以及桌面端实际渲染（含状态切换与投喂计数）。当前仓库中的预览图是设计稿，不是屏幕截图。

## 文件结构

```text
.
├─ client.js            # 大肥鱼 UI、状态映射、交互、localStorage 计数
├─ index.js             # Host 半个 bundle（空实现）
├─ cordis.patch.yml     # 插入 fatfish-tank 插件行
├─ locale/zh.json       # 插件管理器里的中文标题与说明
├─ locale/en.json       # 英文标题与说明
├─ docs/                # 详情页文档与 640×300 预览图
├─ assets/              # dafeiyu-front.png：社区大肥鱼正面立绘
├─ assets/animations/    # happy_hop / eating_rice / coding / sleepy_yawn 透明 WebM 动作
├─ icon.png             # 插件图标（立绘头部裁切）
└─ THIRD_PARTY_NOTICES.md # 素材来源与授权
```

## English

**dsh-fatfish-tank** is a client plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) that puts a chubby Q-style "Fat Fish" (Dafeiyu) floating under the composer (no frame). The front sprite comes from [RYANFFY/deepseek-dafeiyu-pet](https://github.com/RYANFFY/deepseek-dafeiyu-pet): dark-blue wavy hair, a looped ahoge, a white frilled maid headdress, blue side bows, whale-fin ears, a whale tail, and a navy maid dress with a white apron and a little blue whale emblem. Dafeiyu / whale-girl is a community-created character under CC BY-NC-SA 4.0, not official DeepSeek material.

- While the agent works, she floats under the composer typing code (a transparent WebM clip); she pauses when the session is waiting on you and cruises when idle.
- After 90 idle seconds she naps (a yawn clip once, then a slow breathing animation); a finished run gets a short quip, and an unread failure shows an error state.
- Click her to make her hop happily and get a random quip; **Feed** plays an eating-rice clip, increases today's count in `localStorage` and grows her a little.
- Right-click her for **Quiet for 1 hour / End quiet time** and **Reset today's feed count**; quiet mode stops all motion and is stored in `localStorage`.
- Videos pause while the page is hidden; browsers without transparent WebM (for example Safari) fall back to the static sprite.
- Poke it 7 times quickly for a golden easter egg. Chinese / English UI, theme tokens, reduced-motion support.

The single install package for `v1.8.0`, `dsh-fatfish-tank-1.8.0.tgz`, is attached to the [GitHub Release](https://github.com/DingZhen159/dsh-fatfish-tank/releases/latest):

```powershell
dsh plugin --profile desktop add "https://github.com/DingZhen159/dsh-fatfish-tank/releases/download/v1.8.0/dsh-fatfish-tank-1.8.0.tgz"
```

The release also includes `SHA256SUMS.txt`. For GUI installation, use the repository ZIP or the release's auto-generated `Source code (zip)`, extract it, then pick the directory under **Settings → Plugins → Add plugin**; this avoids keeping a second uploaded zip asset.

You can still install by picking the repo directory under **Settings → Plugins → Add plugin**, or from the source CLI tarball:

```powershell
dsh plugin --profile desktop add "https://codeload.github.com/DingZhen159/dsh-fatfish-tank/tar.gz/refs/heads/main"
```

No network requests. The feeding count stays in this browser under `dsh-fatfish-tank.feed.v1`. The preview image is an illustration, not a screenshot; the live dock and its states were inspected in the running DSH Desktop app during development.

## 开发

- [DEVELOPMENT.md](DEVELOPMENT.md) — 开发/验证环境、已知报错原因、不兼容范围与限制
- [CHANGELOG.md](CHANGELOG.md) — 版本记录

## 素材与授权 / Credits & license

- **代码 / Code** — MIT, see [LICENSE](LICENSE).
- **角色 / Character** — 大肥鱼 / Dafeiyu / 鲸鱼娘 is a community-created character under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) (attribution, non-commercial, share-alike). Not an official DeepSeek character. See the authorization note in [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet).
- **立绘 / Sprite** — [`sprites/正面_306.png`](https://github.com/RYANFFY/deepseek-dafeiyu-pet/blob/729164b077db53cd73924c9fce3ade0eb8ecbdb8/sprites/%E6%AD%A3%E9%9D%A2_306.png) from [RYANFFY/deepseek-dafeiyu-pet](https://github.com/RYANFFY/deepseek-dafeiyu-pet) (repo code MIT; character art CC BY-NC-SA 4.0). Changes here: scaled to 50px tall and embedded as a base64 PNG in `client.js`; head-cropped `icon.png`; placed in the `docs/preview.svg` illustration. These adaptations are shared under CC BY-NC-SA 4.0.
- **动作 / Action clips** — `happy_hop.webm`, `eating_rice.webm`, `coding.webm`, `sleepy_yawn.webm` from [luweiyabo/dsh-whale-pet](https://github.com/luweiyabo/dsh-whale-pet) (repo code MIT; character art CC BY-NC-SA 4.0); the first three correspond to `点击回应-开心跃动`, `吃白饭`, `写代码` in [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet). Changes here: embedded as base64 WebM data URIs in `client.js`; used for click / feed / agent-working / idle-nap actions; originals kept in `assets/animations/`. Shared under CC BY-NC-SA 4.0.
- **参考 / Reference** — [TreapGoGo/deepseek-whale-girl](https://github.com/TreapGoGo/deepseek-whale-girl).
- **非商业 / Non-commercial** — Do not sell this plugin or its character assets; do not use them commercially.

## License

Code: MIT © 2026 DingZhen159. Character artwork and derivatives: CC BY-NC-SA 4.0. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
