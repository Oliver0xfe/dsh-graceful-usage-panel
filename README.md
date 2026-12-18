# 优雅会话用量指示（`dsh-graceful-usage-panel`）

面向 **DeepSeek Harness** 的原生 Cordis 前端插件，优化会话 Token 统计与输入框布局体验：

## 核心能力

- **精准挂载与垂直对齐**：在每轮顶部「已完成，用时 xx / 已停止 / 处理失败」以及运行中「深度求索中，用时 xx ···」正后方渲染优雅用量胶囊，动态校准左列宽度，实现全会话垂直一条线对齐。
- **实时推进 + 历史每轮定格**：
  - 胶囊采用 **`累计轮数 本轮步数 · 速率`** 口径（`xx 轮 xx 步 · xx tok/s`，每轮步数从 1 重新计数）。
  - 「深度求索中」运行时随每步完成实时推进步数、Token、模型用时、工具用时、平均 TTFT 与 TPS。
  - 「已完成 / 已停止 / 处理失败」自动保留该轮结束时的定格快照，翻看历史记录不丢失。
- **双层详情弹窗**：点击任意胶囊向上弹出完整明细面板，分「本轮明细」与「会话累计」两段展示模型路由、缓存命中率、未缓存输入、缓存读取、缓存写入、输出（含推理 Token）、模型用时、工具用时、平均 TTFT 与 TPS。
- **上下文用量移至模型左侧 + 输入框略微下移**：
  - 将原本位于输入框下方的上下文占用环（`15%`）移至输入框右下角模型选择器左侧，点击可查看系统提示词 / 工具定义 / 对话消息构成明细。
  - 自动收起原底部空白 dock 并保留协调的底边距，使输入框整体略微下移，视野更紧凑舒适。
- **干净禁用原生冗余用量指示**：自动覆盖隐藏输入框下方自带的 `activity` / `usage` 胶囊与每轮回复底部自带的「消耗 xx tok」按钮，完整保留复制、分支、时间戳与插件操作栏。
- **完全复用官方设计令牌**：自动适配亮色 / 暗色主题与字号设置，插件停用或卸载时样式与 Slot 覆盖自动清理。

## 效果演示

![优雅会话用量指示效果演示](./docs/preview.svg)

## 环境要求

- DeepSeek Harness `>= 0.3.0-rc.0`

## 安装方法

### 方式一：在 DeepSeek Harness 插件页直接安装（推荐）

打开 DeepSeek Harness 侧边栏 **插件（Plugins）** → **安装外部插件**，输入本仓库 Git 地址即可开箱即用（已预构建 `lib/`，无需运行任何构建脚本）：

```text
git+https://github.com/Oliver0xfe/dsh-graceful-usage-panel.git
```

### 方式二：本地克隆链接安装

```powershell
git clone https://github.com/Oliver0xfe/dsh-graceful-usage-panel.git
```

然后在你的 DeepSeek Harness profile（如 `~/.dsh/profiles/desktop/package.json`）中以 `link:` 方式引入并在 `dsh.profile.bundles` 中启用 `"dsh-graceful-usage-panel"`。

## 本地开发构建

修改 `src/client/` 下的 TypeScript 或 CSS 源码后，使用 Node 24+ 重新生成浏览器 bundle（`lib/client.js` 与 `lib/index.js`）：

```powershell
node scripts/build.mjs
```

## License

MIT
