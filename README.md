# NEO-CODEX

为 Windows 版 ChatGPT / Codex 桌面客户端提供玻璃材质、动态壁纸和点阵动效。点击窗口顶部的点阵按钮，或按 **Alt + Shift + P**，就能打开右侧设置面板。可随时关闭皮肤。

## 安装

需要 Windows 10/11、Microsoft Store 的 OpenAI.Codex 桌面客户端、Node.js 22 或更高版本和 Git。请先保存工作，从系统托盘完全退出客户端。私有仓库需要使用有访问权限的 GitHub 账号。

在 Windows PowerShell 中运行

```powershell
npm.cmd install -g git+https://github.com/opsiioo/NEO-CODEX.git
neo-codex.cmd install
```

日常从开始菜单打开 **Codex**。若同名快捷方式已有其他用途，安装器会使用 **Codex (NEO-CODEX)**。请以安装结果显示的路径为准。无需每天运行命令，也没有开机启动任务。

也可以从 [GitHub Releases](https://github.com/opsiioo/NEO-CODEX/releases) 下载 CLI 安装包。在下载目录运行

```powershell
npm.cmd install -g .\neo-codex-3.0.0.tgz
neo-codex.cmd install
```

## 从 NEO-SKIN 迁移

3.0 起包名和命令都改为 `neo-codex`。如已安装旧版，先停止旧后台，避免两套皮肤同时控制一个窗口。

- **旧版 npm 包**。先运行 `neo-skin.cmd uninstall` 恢复此前迁移的快捷方式。确认成功后运行 `npm.cmd uninstall -g neo-skin`。
- **NEO-SKIN-Desktop 便携版**。在旧目录运行 `node .\bin\neo-skin.mjs stop`，保留旧文件夹作为备份。旧入口仍会启动旧版。请使用新安装结果中的入口。

便携版的本地文件不会自动迁入。新版配置和导入的壁纸保存在 `%LOCALAPPDATA%\NEO-CODEX`。更新 3.x 时重复上面的安装步骤即可。Windows PowerShell 5.1 请使用带 `.cmd` 的命令。

## 外观和壁纸

| 面板 | 可调整内容 |
| --- | --- |
| 外观 | 侧栏、会话和输入框共享的颜色、透明度、磨砂，文字与按钮配色，代码背景和环境光 |
| 壁纸 | 本地图片、视频与 Wallpaper Engine，独立于前景材质的景深和遮罩，原像素填充 |
| 面板 | 调整插件弹框本身的颜色、清透度和圆角，或切回经典黑 |
| 点阵、动效、伙伴 | 点阵形态、动画、输入反馈和像素伙伴 |

使用 Wallpaper Engine 时先启动该程序，再在「壁纸」里选择项目。需要自定义组件时优先选「纯实时」。自动清晰度根据实际窗口像素选择 1080p 或 1440p，性能不足时可改为 720p。仅使用可信的网页壁纸。详见[使用说明](使用说明.md)。

## 管理与卸载

| 命令 | 用途 |
| --- | --- |
| `neo-codex.cmd --version` | 查看 CLI 版本 |
| `neo-codex.cmd launch` | 启动客户端及皮肤 |
| `neo-codex.cmd status` | 查看后台状态和数据目录 |
| `neo-codex.cmd doctor` | 检查客户端与连接 |
| `neo-codex.cmd stop` | 停止皮肤后台 |

卸载时先移除启动入口，再卸载 npm 包。默认保留配置和导入文件。

```powershell
neo-codex.cmd uninstall
npm.cmd uninstall -g neo-codex
```

## 工作方式与许可

这是第三方桌面外观工具，与 OpenAI 和 Wallpaper Engine 无隶属关系。它通过启动入口启用客户端本机调试连接，在官方窗口内加载界面。调试连接有权访问窗口内容，请仅在可信电脑上使用。安装器不会改写官方 EXE。从原始商店入口打开的普通实例可能无法加载皮肤，客户端更新也可能影响兼容性。

整合版基于 [Codex Prism 0.4.4](https://github.com/XiGuaOhh/codex-prism) 和 [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism)，按 [GPL-3.0-only](LICENSE) 分发。保留[原版 NEO-SKIN 的 MIT 声明](LICENSE-NEO-SKIN.txt)、[修改记录与署名](NOTICE)和[第三方声明](THIRD_PARTY_NOTICES.md)。运行 `npm.cmd test` 检查源码，`npm.cmd pack` 生成 CLI 包。
