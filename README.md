# NEO-SKIN 2.3.0 · Windows 桌面 CLI 皮肤插件

用 npm 安装，之后从 **ChatGPT · NEO-SKIN** 打开官方 ChatGPT / Codex 合并版。右侧点阵下方的开关控制皮肤，退出后记住上一次选择。日常使用无需打开终端。

## 2.3.0 的快捷方式管理

安装程序会创建或更新当前用户桌面和「开始」菜单中的 **ChatGPT · NEO-SKIN**。如果这两个目录的顶层已有 `ChatGPT.lnk`，插件会检查它是否指向本机已验证的官方程序或对应商店应用，并跳过带参数、目标未知、符号链接及其他自定义入口。

安装者会看到可迁移文件的路径。输入要迁移的编号，例如 `1 2`，确认后插件将原文件备份到 `%LOCALAPPDATA%\NEO-SKIN\shortcut-backups`，校验 SHA-256 后移走原快捷方式。皮肤入口始终标注 NEO-SKIN。直接回车或在非交互环境运行会保留原快捷方式。重复安装不会覆盖已有备份。

**商店应用的「开始」菜单注册项**可能没有对应的 `.lnk` 文件。这时插件会保留系统注册的 ChatGPT，另列出皮肤入口。要固定到「开始」，执行 `neo-skin.cmd shortcuts locate`，右键选中的皮肤入口，选择「固定到开始屏幕」。Windows 管理已有的固定项，插件不改任务栏、公共桌面、应用目录、协议或登录启动项。

| 命令 | 用途 |
| --- | --- |
| `neo-skin.cmd shortcuts status` | 查看快捷方式及备份状态 |
| `neo-skin.cmd shortcuts setup` | 重新选择要迁移的快捷方式 |
| `neo-skin.cmd shortcuts locate` | 在资源管理器中选中开始菜单的皮肤入口 |
| `neo-skin.cmd shortcuts restore` | 恢复原快捷方式，保留皮肤入口 |
| `neo-skin.cmd uninstall` | 先恢复原快捷方式，再移除皮肤入口 |

恢复时如果发现同名新文件或备份校验失败，操作会停止并保留备份。先处理冲突，之后再重试。请先运行插件的卸载命令，再卸载 npm 包。

## 渲染与外观

- 启动和刷新时先显示深色背景与基础玻璃样式。窗口就绪后接入完整效果，使用上传图片时跳过默认雪山图。若客户端不接受预渲染，自动切换到页面就绪后加载。首次打开应用时仍需等客户端建立连接，不保证首帧显示完整皮肤。
- 监听新窗口、页面导航和加载事件，保留定时复查。界面重建时复用已有的开关、壁纸和滤镜。用 `neo-skin.cmd status` 查看提前渲染和兼容模式的窗口数量。
- **原生启动配色默认关闭。** 在「玻璃质感」底部点击「同步配色」可让普通窗口也采用雪山湖畔深色配色。插件只备份个人外观模式和深色主题两个字段，保留原字体。点击「恢复原配色」可以撤销同步，保留后来手动修改过的字段。下次启动客户端后生效。同步配色和完整皮肤开关相互独立。

## 安装一次

适用于 Windows 的 Microsoft Store OpenAI.Codex 合并版，需要 Node.js 20 或更高版本，以及 Windows .NET Framework 自带的 C# 编译器。安装前先保存工作并从系统托盘完全退出 ChatGPT。使用有仓库访问权限的 Git 账号执行以下命令。

```powershell
npm.cmd install -g git+https://github.com/opsiioo/NEO-SKIN.git
neo-skin.cmd install
```

也可下载 [CLI 安装包](downloads/neo-skin-2.3.0.tgz)，在下载目录运行 `npm.cmd install -g .\neo-skin-2.3.0.tgz`，再执行 `neo-skin.cmd install`。PowerShell 5.1 使用 .cmd 入口，无需改变系统执行策略。更新时重复安装命令。

1. 在桌面或开始菜单打开 **ChatGPT · NEO-SKIN**。可把这个快捷方式固定到任务栏。首次使用独立配置时可能需要在官方窗口登录。
2. 直接点主界面右侧的小开关。关闭后恢复原外观，保留点阵和开关。重新启用无需重启。已经打开的插件窗口同步开关状态。
3. 点上方点阵或按 **Alt + Shift + G** 调整外观。按 Esc 收起。ChatGPT 与 Codex 工作区共用设置。

**启动范围**　这是通过 CLI 部署的第三方外观插件。它需要在官方客户端启动时建立私有管道，无法附加到已启动的普通实例。原版商店图标、原有任务栏图标、系统自动恢复和其他应用的链接不会自动加载插件。未替换系统图标或注册开机自启服务。

## 找不到皮肤窗口时

1. 保存草稿。再次打开 **ChatGPT · NEO-SKIN** 时，如果原插件连接仍在，入口会请求客户端打开同一配置的窗口，并保留原连接。普通 ChatGPT 图标可能会打开另一套配置。
2. 按 **Alt + Shift + G** 查看面板。用 `neo-skin.cmd status` 区分控件被遮挡、无焦点、页面隐藏和皮肤关闭。检测只反映页面状态，无法判断其他桌面窗口是否覆盖了它。
3. 从 2.1.0 升级时，已打开的旧进程不能报告可见性。如果找不到对应窗口，保存工作并从系统托盘退出旧实例，再打开 **ChatGPT · NEO-SKIN**。无需删除用户配置或重新安装。

## 外观与壁纸

- 玻璃提供清透、柔雾、深海预设，可调不透明度、背景模糊、高光、输入框边缘折射、圆角和饱和度。可分别关闭追光视差和点击波纹。点阵支持六种运动、三种形状、速度、密度、颜色、辉光和减少动态效果。生成状态依赖原窗口的停止按钮等界面标记。
- “壁纸”可上传本地图片（JPG、PNG、WebP、AVIF，最多 20 MB）。也可启动 Wallpaper Engine，再点“跟随当前”。通过 [getWallpaper](https://help.wallpaperengine.io/en/functionality/cli.html) 获取主屏项目，仅解析该项目。图片直接显示、可解码的 MP4/WebM 静音循环，场景与网页项目使用预览图，媒体上限 100 MB。另有 [DSH 兼容接口](https://github.com/marlonLau/dsh-wallpaper-engine) 选图，需本机已提供 26384 接口。不会遍历 Steam 库。

## CLI 管理

- `neo-skin.cmd install` 使用包内的 bin/DesktopHost.cs 在本机生成小型无控制台入口，写入桌面和开始菜单快捷方式。入口调用同一个 npm 包中的 bin/neo-skin.js，随后由 CLI 启动官方 ChatGPT.exe。正常点击快捷方式无需 PowerShell。
- `neo-skin.cmd doctor` 检查客户端、资源和启动入口。若未找到商店应用，先打开官方 ChatGPT，运行安装命令重新记录路径，再从托盘退出并改用新入口。
- `neo-skin.cmd status` 查看上次连接。排障时可运行 `neo-skin.cmd start` 查看终端日志。兼容旧命令 on 和 off。
- `neo-skin.cmd sync status` 查看是否存在原生配色备份。`neo-skin.cmd sync apply` 同步配色，`neo-skin.cmd sync restore` 恢复。通过官方程序自带的 codex.exe 配置接口写入，版本冲突时停止。备份位于 %LOCALAPPDATA%\NEO-SKIN\native-colors-v1.json。
- 卸载时如需撤销原生配色，先执行 `neo-skin.cmd sync restore`。从托盘退出后依次执行 `neo-skin.cmd uninstall` 和 `npm.cmd uninstall -g neo-skin`。保留 %LOCALAPPDATA%\NEO-SKIN 内的设置、上传图片和桌面配置。
- [源文件 ZIP](downloads/NEO-SKIN-Desktop-2.3.0.zip) 可解压到固定位置，使用 `node bin/neo-skin.js install`。此方式需保留解压目录。

## 已有 Codex Dream Skin

只想导入视觉主题时，用 [NEO-SKIN 雪山湖畔主题](downloads/NEO-SKIN-DreamSkin.zip)。在 Dream Skin 主题库选择“导入主题 ZIP”，选中 NEO-SKIN · 雪山湖畔，再点击应用。选这个文件时不要解压。它只含 theme.json、theme.css、background.png。不要把整个桌面安装包当成主题导入。两种方式任选其一，避免两个注入器同时运行。

简化主题使用 Safe CSS 控制原侧栏、顶栏、项目列表、消息、输入框与弹窗的玻璃效果。主题包不能执行脚本，动态点阵、折射、交互控制面板与 Wallpaper Engine 由桌面专版实现。

## 工作方式与限制

参考 [Codex Dream Skin](https://github.com/Fei-Away/Codex-Dream-Skin) 将主题直接加载到官方渲染窗口的做法。NEO-SKIN 独立实现，通过启动时继承的 Chromium 调试管道连接，不监听网络调试端口。仅处理本地 app 协议下具有原生桌面布局特征的窗口。客户端刷新时重新检查，排除外部网页、宠物浮层及辅助窗口。窗口内脚本运行在隔离环境，不读取聊天正文或提交问题。通过独立的 desktop-profile 目录启动官方程序，可能需要在官方程序内重新登录，原配置不迁移。标准图标打开的既有实例不能被直接接管。

桌面版依赖客户端允许调试管道和匹配的界面结构。若当前版本不支持，启动器会报告失败。此时可使用上面的 Dream Skin 主题，或在支持导入主题的深色外观设置里粘贴 Codex-theme.txt 中的配色。单独导入配色不含自定义背景与动效。

已检查 Windows 商店版主程序定位、CLI 快捷方式安装与移除、模拟双工作区切换、原输入框保留、开关持久化、刷新重挂载，以及 Dream Skin v1.5.5 与主分支的主题校验器。官方客户端及真实 Wallpaper Engine 项目的端到端加载情况仍需实机确认。运行 `npm test` 做本地检查。

设计参考 [Glisse](https://github.com/0kzh/glisse) 和 [Dot Motion Builder](https://github.com/LerSent001/dot-motion-builder)。内置雪山湖景为生成图。非官方项目，与 OpenAI、Wallpaper Engine 和上述项目无隶属关系。
