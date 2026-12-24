# Third-party notices

## 大肥鱼 / Dafeiyu / 鲸鱼娘 character

- 角色：大肥鱼 / 鲸鱼娘，社区共创形象（包括社区 Q 版二创），**不是** DeepSeek 官方角色。
- 授权：Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
  (CC BY-NC-SA 4.0) — https://creativecommons.org/licenses/by-nc-sa/4.0/
- 形象授权声明参考：[PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)
  README「形象授权」（commit `41adc398ee51c7cd966e01f8d97a906c7a363199`）。
- 本插件使用的正面立绘：来自 [RYANFFY/deepseek-dafeiyu-pet](https://github.com/RYANFFY/deepseek-dafeiyu-pet)
  的 `sprites/正面_306.png`（commit `729164b077db53cd73924c9fce3ade0eb8ecbdb8`）。
  该仓库代码许可证为 MIT；角色立绘按上述 CC BY-NC-SA 4.0 使用。
- 社区参考图集：[TreapGoGo/deepseek-whale-girl](https://github.com/TreapGoGo/deepseek-whale-girl)
  （commit `1a47dcdbe33beb1da1b342024675cd1bc9620ed5`）。
- 本插件对素材的修改：把正面立绘等比例缩放到 50px 高并内嵌为 `client.js` 里的 base64 PNG；
  `icon.png` 为立绘头部裁切；`docs/preview.svg` 把立绘放进无框预览插图。
  这些修改后的素材同样按 CC BY-NC-SA 4.0 共享。
- 本插件不暗示上述项目、作者或 DeepSeek 的认可或背书；请勿将角色素材或本插件用于商业用途。

## Code

The plugin's own code (Host plugin, Client logic, CSS, locale dictionaries) is licensed under
the MIT License in `LICENSE`.

## 大肥鱼 action animations

- Source: [luweiyabo/dsh-whale-pet](https://github.com/luweiyabo/dsh-whale-pet) (repository code MIT),
  files `assets/thumb/clicks/happy_hop.webm`, `assets/thumb/food/eating_rice.webm`,
  `assets/thumb/work/coding.webm`, `assets/thumb/daily/sleepy_yawn.webm`
  (commit `f3b964f1e37c10cb9749b9b9ec1ac804f1927b2e`).
  They correspond to `点击回应-开心跃动`, `吃白饭`, `写代码` in
  [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet); the character and
  animation assets are used under CC BY-NC-SA 4.0.
- Modifications in this plugin: the four transparent WebM clips are embedded as base64 data
  URIs inside `client.js` and played for click / feed / agent-working / idle-nap actions; unmodified
  copies are kept in `assets/animations/`. These adaptations are shared under CC BY-NC-SA 4.0.
