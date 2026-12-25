# Changelog

## 1.8.2 — 2026-12-25

- 修复右键菜单出现在窗口右下角而不是大肥鱼旁边：DSH 输入框所在的 `.composerSeat` 带 `will-change: transform`，会让其中 `position: fixed` 的菜单相对输入框区域定位。菜单改用 `react-dom` 的 `createPortal` 渲染到 `document.body`。
- 菜单改为以鱼按钮的 `getBoundingClientRect()` 为锚点：对齐鱼的水平中心，优先显示在鱼上方，空间不足时显示在下方，并限制在视口内；窗口缩放或页面滚动时自动收起。

## 1.8.1 — 2026-12-24

- 插件显示名改为 **大肥鱼小窝 / Dafeiyu Nook**（`locale` 的 `meta.title`、README、`client.js` 头部注释）；技术包名 `@local/dsh-fatfish-tank` 与仓库名 `dsh-fatfish-tank` 保持不变，避免破坏已安装环境。

## 1.8.0 — 2026-12-24

- 状态机升级：读取 `completionUnread` / `completionFailed`；`running` 结束时给出收工/翻车反馈，未读失败显示 `error` 状态。
- 空闲 90 秒进入打盹：播一次 `sleepy_yawn.webm`（来自 luweiyabo/dsh-whale-pet），随后用 CSS 呼吸动画；点击/投喂/状态变化唤醒。
- 右键菜单：安静 1 小时 / 取消安静、重置今日投喂；安静状态写入 `localStorage['dsh-fatfish-tank.quiet.v1']`，到点自动恢复，安静时停止所有动作。
- 页面隐藏时暂停视频；挂载时用 `canPlayType` 检测透明 VP9 WebM，不支持时直接退回静态立绘（Safari 不再显示黑底视频）。
- `client.js` 新增 `ACTION_YAWN` 内嵌动作；中英文案、README、DEVELOPMENT、THIRD_PARTY_NOTICES 同步更新。
- GitHub Release 仍只上传 `dsh-fatfish-tank-1.8.0.tgz` 与 `SHA256SUMS.txt`，GUI 安装使用自动生成的源码 zip。

## Unreleased (docs)

- 新增 `DEVELOPMENT.md`（环境、已知报错、不兼容范围与验证记录）与 `CHANGELOG.md`；运行时无变化。
- 1.7.0 的 GitHub Release 安装包只保留 `dsh-fatfish-tank-1.7.0.tgz`（CLI 直接从 URL 安装）与 `SHA256SUMS.txt`；GUI 安装使用仓库 ZIP 或 Release 自动生成的 `Source code (zip)`，不再重复上传自定义 zip；README 同步说明。

## 1.7.0 — 2026-12-24

- 固定状态/语录文字区为 132×30 透明区域，最多两行，超出省略；去掉文字框背景/边框。
- 根节点与投喂按钮宽度固定，切换语录不再推动旁边元素；投喂按钮宽度 78。
- 保留 1.6.0 的无外框与静态/动作统一可见高度（约 50px）。

## 1.6.0 — 2026-12-24

- 去掉鱼缸圆角边框和渐变底，只保留透明的宠物区；预览图同步无框。
- 视频动作的可见角色高度与静止立绘对齐（视频框 123×69，`bottom: -6px`；容器 `overflow: visible`）。
- 宠物区缩为 96px 宽。

## 1.5.0 — 2026-12-24

- 加入真实透明 WebM 动作：点击开心跳、投喂吃白饭、Agent 运行时写代码。
- 动作素材来自 `luweiyabo/dsh-whale-pet`，署名加入第三方声明。

## 1.4.0 — 2026-12-24

- 改用社区标准正面立绘（`RYANFFY/deepseek-dafeiyu-pet` 的 `sprites/正面_306.png`）。
- 图标改为立绘头部裁切 `icon.png`；预览图改为真实立绘；补充 CC BY-NC-SA 4.0 授权声明。

## 1.3.0 — 2026-12-24

- 深蓝长卷发、女仆头饰、蓝蝴蝶结、鲸尾与围裙小蓝鲸的手绘 Q 版（后续被 1.4.0 替换为标准立绘）。

## 1.2.0 — 2026-12-24

- 手绘版本增加荷叶边头饰、长卷发、白饭等细节；后续确认不是社区标准形象。

## 1.1.0 — 2026-12-24

- 将初始橙色小鱼换成蓝发鲸鱼娘手绘形象，调整 dock 尺寸。

## 1.0.0 — 2026-12-24

- 初始版本：输入框下方鱼缸、状态联动（干活/等待/空闲）、点击/投喂、金色传说、localStorage 计数、中英文本地化、图标与详情页。
