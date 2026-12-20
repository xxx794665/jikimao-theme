<div align="center">
  <img src="assets/logo.svg" width="84" height="84" alt="极其猫 Theme Logo" />
  <h1>极其猫 · Gemini Cat Theme</h1>
  <p><strong>专为 Google Antigravity 打造的独立二次元「极其猫」双模式主题 + 可点击互动输入框挂件</strong></p>
  <p>
    <a href="#效果预览">效果预览</a> ·
    <a href="#核心特性">核心特性</a> ·
    <a href="#交互玩法">交互玩法</a> ·
    <a href="#安装方法">安装方法</a> ·
    <a href="#安全与独立性说明">安全说明</a>
  </p>
</div>

---

## 简介

**极其猫（`jikimao-theme`）** 是一款完全独立的 **Google Antigravity** 插件，将官方原生 `/theme` 主题与轻量级独立 `sidecar` 互动挂件合二为一：

- **深浅双模式星象配色**：深色「紫夜星穹」与浅色「奶紫晨星」共享 `极其猫` 主题预设，全套 UI 与代码高亮色板均满足 WCAG AA 可读性标准。
- **主页插画 + 动态星轨聊天背景**：自带深浅两张统一原画设定的「双色异瞳（左粉红 · 右琥珀金）蓝紫粉渐变猫娘」定制主页插画壁纸，以及纯 CSS 驱动、零 JS 开销的动态对话背景（深色为紫夜极光 + 划过流星 + 旋转星环 + 上浮星屑；浅色为奶紫流云 + 飘落樱花瓣与金星）。
- **可点击变表情的输入框极其猫挂件**：直接挂载在输入框卡片（`.surface-composer-card`）正上沿，内置 **6 套双色异瞳原画级高清表情差分**，完美自适应 **1080p / 2K / 4K** 与任意 DPI 缩放，绝不变形、绝不悬空，点击即可切换表情并弹出傲娇吐槽气泡。
- **完全独立、零侵入**：不修改 Antigravity 本体文件，也不注入或修改 `agy-powertools` 等任何第三方插件；别的插件如何更新、重装都不会影响极其猫。

---

## 效果预览

### 6 套高清交互表情差分（单击循环切换）

<p align="center">
  <img src="docs/preview-expressions.png" alt="极其猫 6 套表情差分：开心、星星眼、害羞、傲娇、打盹、泪汪汪" width="100%" />
</p>

<p align="center">
  <sub>从左到右：开心（Happy） · 星星眼（Starry） · 害羞（Shy） · 傲娇鼓嘴（Tsundere） · 打盹（Sleepy） · 泪汪汪（Teary）</sub>
</p>

### 深浅双模式主页壁纸

<table>
  <tr>
    <th width="50%">深色模式 · 紫夜星穹（Dark）</th>
    <th width="50%">浅色模式 · 奶紫晨星（Light）</th>
  </tr>
  <tr>
    <td><img src="assets/home-dark.jpg" alt="深色模式主页壁纸" width="100%" /></td>
    <td><img src="assets/home-light.jpg" alt="浅色模式主页壁纸" width="100%" /></td>
  </tr>
</table>

---

## 核心特性

- **原生 `/theme` 双色主题包**：深色 `#12101d` 紫夜星穹与浅色 `#f6f3fa` 奶紫晨星，支持在 **Settings > Appearance > Preset** 随时切换。
- **低干扰纯 CSS 动态背景**：基于浏览器原生 SVG `@keyframes` 渲染并支持 `prefers-reduced-motion`；高可读性，不抢正文和代码视线。
- **1080p / 2K / 4K 全分辨率自适应**：挂件锚定在 `.surface-composer-card` 顶部（`bottom: calc(100% - 2px)`）并严格锁定原始长宽比 `240 / 234`，即使输入框多行撑高或跨分辨率切换窗口也始终严丝合缝贴在输入框上沿。
- **智能避让授权框**：弹出命令权限审批或确认对话框时，自动检测输入框顶边按钮并平滑躲藏让位，绝不遮挡「提交」按钮；确认完成后自动重新探头。
- **AI 思考态优雅联动**：Agent 生成回复时切换为轻柔歪头呼吸 + 紫金星辉光晕 + 头顶三颗星点波浪起伏指示器，回复完成飘出小星光庆祝；若正在打盹会自动醒来切星星眼。
- **零外部依赖、干净启停**：Sidecar 仅使用 Node.js 22+ 原生模块；停用或卸载插件时自动清理 DOM 与样式表，零残留。

---

## 交互玩法

| 操作 | 效果 |
| :--- | :--- |
| **左键单击小猫** | Q 弹挤压弹跳 + 依次切换 6 套高清表情 + 飘特效粒子 + 弹出专属傲娇气泡 |
| **3 秒内连戳 5 下** | 触发隐藏连击彩蛋：委屈发抖 + 切泪汪汪表情 + 专属吐槽 |
| **双击小猫** | 循环切换 4 档尺寸（自适应 / 小只 78px / 中只 98px / 大只 122px），自动记忆 |
| **右键单击小猫** | 随机抽取彩蛋表情与隐藏台词 |
| **AI 思考 / 输出中** | 轻柔歪头呼吸 + 星辉光晕 + 头顶三颗星点波浪起伏；回复结束飘 `✨` 庆祝 |
| **弹出授权确认框** | 自动平滑躲藏并穿透点击，绝不遮挡「提交」按钮；关闭后自动恢复探头 |

---

## 安装方法

> 环境要求：Google Antigravity Desktop App `v2.42.0+`；若启用交互挂件 Sidecar，需本机已有 Node.js `>= 22` 且 Antigravity 已开启本地调试端口（与常规桌面端增强插件相同）。

### 方式一：通过 Agent / Skill 一键自动安装（推荐）

本仓库内置标准 Skill（[`skills/jikimao-theme/SKILL.md`](skills/jikimao-theme/SKILL.md)）。你可以任选以下两种方式通过 Skill 安装：

#### 1. 直接发给 Antigravity 对话框自动安装

复制下面这段提示词直接发送给 Antigravity：

> 请帮我安装极其猫主题插件仓库：https://github.com/xxx794665/jikimao-theme 。先阅读仓库里的 `README.md` 和 `skills/jikimao-theme/SKILL.md`，将仓库克隆到 `~/.gemini/config/plugins/jikimao-theme`（保持完全独立，不要修改其他已安装插件或客户端本体文件），校验 JSON 和 `main.mjs` 语法后，给我插件直达链接和启用指引。

#### 2. 使用 `skills` CLI 安装仓库自带 Skill（供后续调教/自定义）

```bash
npx skills add https://github.com/xxx794665/jikimao-theme
```

安装该 Skill 后，即可在对话中直接让 Agent 帮你自动安装/更新插件、修改吐槽台词、新增表情差分或微调配色与动态背景。

---

### 方式二：命令行手动安装

直接将仓库克隆到 Antigravity 的全局插件目录：

- **Windows (PowerShell)**
  ```powershell
  git clone https://github.com/xxx794665/jikimao-theme.git "$env:USERPROFILE\.gemini\config\plugins\jikimao-theme"
  ```

- **macOS / Linux**
  ```bash
  git clone https://github.com/xxx794665/jikimao-theme.git "$HOME/.gemini/config/plugins/jikimao-theme"
  ```

---

### 启用步骤

1. 打开 Antigravity 的 **Plugins / Customizations** 页面，找到 **极其猫 · Gemini Cat Theme**。
2. 在 **Themes** 区域选择深色或浅色的 **极其猫** 主题卡片，点击 **Apply**（也可在 **Settings > Appearance > Preset** 中随时切换）。
3. 启用并启动插件自带的 Sidecar **「极其猫互动挂件」**（首次安装如未立即显示启动开关，切换一次插件开关或重启一次 Antigravity 即可自动拉起并常驻）。

---

### 更新与卸载

- **更新**：
  ```bash
  git -C ~/.gemini/config/plugins/jikimao-theme pull --ff-only
  ```
- **卸载**：在 Antigravity 插件页点击卸载，或直接删除 `~/.gemini/config/plugins/jikimao-theme` 目录即可（Sidecar 退出时会自动清理注入的 DOM 与样式）。

---

## 目录结构

```text
jikimao-theme/
├── plugin.json                        # Antigravity 插件清单
├── README.md                          # 项目文档与安装指南
├── LICENSE                            # MIT 许可证
├── assets/
│   ├── logo.svg                       # 插件徽章图标
│   ├── home-dark.jpg                  # 深色模式主页插画壁纸
│   ├── home-light.jpg                 # 浅色模式主页插画壁纸
│   ├── chat-dark.svg                  # 深色动态流星极光背景
│   ├── chat-light.svg                 # 浅色动态流云樱星背景
│   ├── chat-column-dark.svg           # 深色阅读列星象边线
│   └── chat-column-light.svg          # 浅色阅读列星象边线
├── themes/
│   ├── jikimao-dark.json              # 深色配色与壁纸预设
│   └── jikimao-light.json             # 浅色配色与壁纸预设
├── sidecars/
│   └── jikimao_pet/
│       ├── sidecar.json               # 独立 Sidecar 清单
│       ├── main.mjs                   # 零依赖 Node.js 守护与安全 DOM 挂载脚本
│       └── sprites.json               # 6 套高清透明 WebP 表情包
├── skills/
│   └── jikimao-theme/
│       └── SKILL.md                   # 安装与自定义 Agent Skill
└── docs/
    └── preview-expressions.png        # 6 套表情差分预览图
```

---

## 安全与独立性说明

- **不修改客户端本体**：绝不改动 `app.asar` 或 Antigravity 安装目录内任何文件。
- **不入侵其他插件**：独立运行于 `~/.gemini/config/plugins/jikimao-theme/`，DOM 节点带独立命名空间 `data-agy-ext-root="jikimao-pet"`，与 `agy-powertools` 等插件完全隔离共存。
- **零数据收集**：不发起任何外部网络请求，不读取聊天记录、账号 Token 或系统凭据；仅通过本机回环调试接口挂载视觉挂件，前端全部使用安全 DOM API（零 `innerHTML` / `eval`）。
