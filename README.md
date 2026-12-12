# NEO-SKIN 2.0 · Windows 桌面专版

在官方 ChatGPT / Codex 合并版桌面窗口内更改外观。消息、历史记录、模型选择、文件操作与输入框仍由桌面客户端提供。没有聊天代理、独立聊天页、网页扩展或模型 API。

## 直接使用桌面插件

需要 Microsoft Store 的 OpenAI.Codex 合并版和 Node.js 20 以上。建议先保存草稿并从托盘退出 ChatGPT。

- 下载 [Windows 桌面专版](downloads/NEO-SKIN-Desktop-2.0.1.zip)，解压到固定位置，双击 **Start-NEO-SKIN.cmd**，保留终端。若检测到正在运行的 ChatGPT，启动器会等待最多 5 分钟，等你从系统托盘退出后再启动。完全退出后也可用 **ChatGPT + Codex.cmd** 隐藏终端。它会启动这台电脑已安装的官方 ChatGPT.exe，同时将样式加载到其主窗口。两个工作区共用该入口。
- 在原窗口点右侧点阵按钮，或按 **Alt + Shift + G** 调整玻璃、AI 动效和壁纸。Esc 收起。每次使用皮肤时均从专用入口启动。桌面客户端已运行时不强制结束进程。
- 玻璃提供清透、柔雾、深海预设，可调不透明度、背景模糊、高光、输入框边缘折射、圆角和饱和度。可分别关闭追光视差和点击波纹。点阵支持六种运动、三种形状、速度、密度、颜色、辉光和减少动态效果。生成状态依赖原窗口的停止按钮等界面标记。
- “壁纸”可上传本地图片（JPG、PNG、WebP、AVIF，最多 20 MB）。也可启动 Wallpaper Engine，再点“跟随当前”。通过 [getWallpaper](https://help.wallpaperengine.io/en/functionality/cli.html) 获取主屏项目，仅解析该项目。图片直接显示、可解码的 MP4/WebM 静音循环，场景与网页项目使用预览图，媒体上限 100 MB。另有 [DSH 兼容接口](https://github.com/marlonLau/dsh-wallpaper-engine) 选图，需本机已提供 26384 接口。不会遍历 Steam 库。
- 关闭面板的“启用皮肤”或运行 Restore.cmd 可停用。完全退出后从官方原图标打开可恢复原窗口。不会更改 WindowsApps、app.asar、官方签名或账号配置。

## CLI

在下载了 [CLI 包](downloads/neo-skin-2.0.1.tgz) 的目录执行。没有全局安装时，可在解压目录用 `node bin/neo-skin.js` 替代 `neo-skin`。

```powershell
npm.cmd install -g .\neo-skin-2.0.1.tgz
neo-skin.cmd install
neo-skin.cmd doctor
neo-skin.cmd start
```

PowerShell 5.1 推荐显式使用 .cmd 入口，无需修改系统脚本执行策略。若提示无法定位程序，请先打开官方 ChatGPT，再运行 neo-skin.cmd install，让它重新记录商店版路径。之后正常退出托盘里的 ChatGPT 再启动皮肤。

install 创建本机入口 `%LOCALAPPDATA%\NEO-SKIN\ChatGPT + Codex.cmd`，不会重启程序。start 在终端运行时请保持终端开启。status 查看最近的窗口检测结果，off 停用，on 启用。卸载时退出应用并执行 `npm.cmd uninstall -g neo-skin`。专用目录内有本机设置、图片和独立配置文件，如需清理请先确认没有需要保留的数据。1.x 旧版扩展可自行在原浏览器移除，2.0 不会启动它。

## 已有 Codex Dream Skin

只想导入视觉主题时，用 [NEO-SKIN 雪山湖畔主题](downloads/NEO-SKIN-DreamSkin.zip)。在 Dream Skin 主题库选择“导入主题 ZIP”，选中 NEO-SKIN · 雪山湖畔，再点击应用。选这个文件时不要解压。它只含 theme.json、theme.css、background.png。不要把整个桌面安装包当成主题导入。两种方式任选其一，避免两个注入器同时运行。

简化主题使用 Safe CSS 控制原侧栏、顶栏、项目列表、消息、输入框与弹窗的玻璃效果。主题包不能执行脚本，动态点阵、折射、交互控制面板与 Wallpaper Engine 由桌面专版实现。

## 工作方式与限制

参考 [Codex Dream Skin](https://github.com/Fei-Away/Codex-Dream-Skin) 将主题直接加载到官方渲染窗口的做法。NEO-SKIN 独立实现，通过启动时继承的 Chromium 调试管道连接，不监听网络调试端口。仅处理本地 app 协议下具有原生桌面布局特征的窗口。客户端刷新时重新检查，排除外部网页、宠物浮层及辅助窗口。窗口内脚本运行在隔离环境，不读取聊天正文或提交问题。通过独立的 desktop-profile 目录启动官方程序，可能需要在官方程序内重新登录，原配置不迁移。标准图标打开的既有实例不能被直接接管。

桌面版依赖客户端允许调试管道和匹配的界面结构。若当前版本不支持，启动器会报告失败。此时可使用上面的 Dream Skin 主题，或在支持导入主题的深色外观设置里粘贴 Codex-theme.txt 中的配色。单独导入配色不含自定义背景与动效。

已检查 Windows 商店版主程序定位、模拟双工作区切换、原输入框保留、开关、刷新重挂载，以及 Dream Skin v1.5.5 与主分支的主题校验器。官方客户端及真实 Wallpaper Engine 项目的端到端加载情况仍需实机确认。运行 `npm test` 做本地检查。

设计参考 [Glisse](https://github.com/0kzh/glisse) 和 [Dot Motion Builder](https://github.com/LerSent001/dot-motion-builder)。内置雪山湖景为生成图。非官方项目，与 OpenAI、Wallpaper Engine 和上述项目无隶属关系。
