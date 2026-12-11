# NEO-SKIN

为 ChatGPT 与 Codex 设计的液态玻璃皮肤。背景可以使用内置雪山湖景、自己上传的图片，或由 Windows 上的 Wallpaper Engine 提供。项目为独立开发，未获 OpenAI 或 Wallpaper Engine 官方背书。

![NEO-SKIN 本地预览与玻璃调节面板](preview.jpg)

## 快速开始

需要 Node.js 20 或更高版本。运行时没有第三方 npm 依赖。Windows 用户可解压项目 ZIP，双击 `Preview.cmd` 体验外观，或打开 PowerShell 在解压目录执行以下命令。

```powershell
node .\bin\neo-skin.js preview
```

如需全局命令，在安装包所在目录执行以下命令。仓库是私有的，使用 Git 安装时需先获得访问权限。

```powershell
npm install -g .\neo-skin-1.0.0.tgz
neo-skin install
```

也可以直接从已授权的 GitHub 仓库安装。

```powershell
npm install -g git+https://github.com/opsiioo/NEO-SKIN.git
neo-skin install
```

没有全局安装时，可以在解压目录用 `node .\bin\neo-skin.js` 代替下文的 `neo-skin`。在 PowerShell 禁止运行 npm 脚本的环境中，可使用 `npm.cmd` 和 `neo-skin.cmd`。

## 选择入口

| 入口 | 用法与范围 |
| --- | --- |
| ChatGPT 与 Codex 网页 | 运行 `neo-skin install` 或双击 `Install.cmd`。在 Chrome 的 `chrome://extensions` 或 Edge 的 `edge://extensions` 开启开发者模式，选择“加载已解压的扩展”，指向命令打印的目录。刷新网站。运行 `neo-skin chatgpt` 或 `neo-skin web` 可打开对应网页。 |
| Codex 本地对话 | 在项目目录运行 `neo-skin codex`。需要已登录且支持 `exec --ephemeral --ignore-user-config` 的新版 Codex CLI。Windows 需要 PATH 中有 codex.exe。也可以双击 `Codex.cmd`，此时工作目录是解压目录。 |
| Codex 插件 | 使用下文的 marketplace 命令添加技能。技能帮助启动、安装和还原皮肤，加载技能本身不会改变宿主外观。 |
| Windows 官方桌面客户端（实验） | 正常完全退出应用，再运行 `neo-skin desktop codex` 或 `neo-skin desktop chatgpt`。需要兼容的合并版 Microsoft Store 安装和可用的 Chromium 私有调试管道。 |
| Codex 桌面配色 | 运行 `neo-skin theme` 或复制 Codex-theme.txt 的整行，在支持主题导入的深色外观设置中粘贴。配色和窗口透明偏好受宿主支持限制，此入口没有壁纸和点阵。 |
| 本地外观预览 | `neo-skin preview` 在本机打开预览。发送按钮演示等待状态，无模型请求。Ctrl+C 关闭服务。 |

### Codex 插件安装

在解压后的项目根目录执行。保留该目录，供本地 marketplace 后续使用。

```powershell
codex plugin marketplace add .
codex plugin add neo-skin@neo-skin-local
```

从有读取权限的 GitHub 账号安装时，第一行可换成 `codex plugin marketplace add opsiioo/NEO-SKIN --ref main`。在新对话中输入“使用 $neo-skin 打开外观预览”。插件是启动助手，无法替代浏览器对扩展启用的确认。参见 [OpenAI 插件文档](https://developers.openai.com/plugins/build/plugins) 与 [Chrome 本地扩展加载说明](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)。

### 调整外观

点击右侧点阵按钮或按 **Alt + Shift + G**。Esc 收起面板。各入口的设置独立保存在本机。

- **玻璃质感** 提供清透、柔雾、深海预设，可调不透明度、模糊、边缘高光、输入框边缘折射、圆角和饱和度。折射通过 SVG 位移贴图实现，取决于浏览器合成能力。可关闭悬停追光、视差和点击水波。
- **AI 动效** 提供波浪、绽放、雷达、呼吸、心跳、漩涡。支持圆形、方形、菱形，5 到 13 阶奇数点阵、速度、颜色和辉光。系统减少动态效果时自动静止。网页依靠停止生成按钮等可见状态标记识别等待状态，站点更新后可能需要调整选择器。
- **壁纸** 支持上传 JPG、PNG、WebP、AVIF，最大 20 MB。浏览器在本机缩放到最长边 2400 像素并保存 WebP。可以调暗和虚化壁纸。“恢复默认”会移除保存的自定义图片并关闭跟随。

## Wallpaper Engine

使用浏览器扩展时先运行 `neo-skin bridge` 或 `Wallpaper-Bridge.cmd` 并保持窗口开启。首次连接时按提示允许访问回环地址。CLI 本地界面和实验性桌面模式已内置桥接，无需额外启动。独立离线 HTML 不具备进程访问能力。

1. 启动 Steam 版 Wallpaper Engine。在皮肤面板点“壁纸 → 跟随当前”。Windows 适配器从运行进程定位程序，调用 [官方 getWallpaper 命令](https://help.wallpaperengine.io/en/functionality/cli.html)，获取主屏当前项目。可见时每 20 秒检查一次。
2. 如果另有兼容服务，可用“接口选图”查询 `127.0.0.1:26384/api/wallpaper/list` 并按标题筛选。这是 [DSH 参考项目](https://github.com/marlonLau/dsh-wallpaper-engine) 使用的兼容接口，无法保证每个 Wallpaper Engine 版本提供。接口不可用时改用“跟随当前”或上传图片。
3. 只解析程序指定的项目或接口明确列出的媒体。仅支持 Steam 标准路径中的 431960 工坊项目、myprojects 和 defaultprojects。不会遍历本机素材库，不会改变系统桌面。图片直接显示，MP4/WebM 在浏览器可解码时静音循环。场景、网页和应用项目仅显示可用的预览图，不执行第三方项目代码，也不复刻实时渲染。媒体上限 100 MB，视频分段读取后在内存中播放。

## 权限和恢复

- 网页扩展作用域为 chatgpt.com、chat.openai.com、codex.openai.com。它会修改页面外观，不提取聊天文本。浏览器扩展的设置、图片存于扩展本地存储。更新时重新运行 install 并在扩展管理页重新加载。
- 桥接只监听 127.0.0.1 的 38431 端口，使用随机配对密钥。不要分享安装副本或 bridge.key。默认安装目录为 Windows 的 %LOCALAPPDATA%\NEO-SKIN，其他系统为 ~/.local/share/NEO-SKIN。可通过 NEO_SKIN_HOME 指定专门的空目录。安装包不含配对密钥。
- 本机 Codex 窗口和预览分别使用 38432、38433 端口。不要分享带密钥的启动链接。在本机 Codex 窗口发送时，当前问题和本页最近最多 8 条上下文会交给已登录的 Codex CLI，可能消耗额度。CLI 使用只读沙箱，仍可按问题读取文件。无写入审批、完整 IDE 或官方历史记录同步。刷新清除本页会话。
- 桌面启动器仅将脚本送入自行启动的客户端主页面的隔离执行环境。使用子进程私有管道，无网络调试端口，不改写安装包。需要保留终端。客户端版本、二次启动转发、系统策略或重新加载都可能使连接失效。失败时改用网页或 CLI。正常退出再从原图标启动即可恢复。
- 临时停用请关闭面板底部“启用皮肤”。彻底移除时，在浏览器扩展页删除扩展并刷新网页，停止本地服务，按需移除专用安装目录，执行 `npm uninstall -g neo-skin`。Codex 技能可通过 `codex plugin remove neo-skin@neo-skin-local` 移除。已导入的桌面配色在外观设置中重置。

## 开发和验证

`npm test` 运行 Node 测试，涵盖模拟项目、视频 Range、目录逃逸防护、鉴权、来源校验、桌面地址白名单和发布包检查。Chrome 隔离配置下使用本地测试页面验证了 MV3 扩展、私有管道和界面交互。未在已登录的线上页面、用户的真实 Wallpaper Engine 项目或官方桌面进程中完成端到端验收。

视觉设计参考 [Glisse](https://github.com/0kzh/glisse) 与 [Dot Motion Builder](https://github.com/LerSent001/dot-motion-builder)。背景适配思路参考 [DSH Wallpaper Engine](https://github.com/marlonLau/dsh-wallpaper-engine)。界面、渲染与适配代码独立实现，内置雪山湖景为生成图。代码采用 MIT 许可。
