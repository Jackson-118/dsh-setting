# dsh-setting

给 DSH 桌面端左下角账号行加一个**设置齿轮**：头像和名字右边多一个 28×28 的齿轮按钮，点一下先顿一下、再借惯性转两圈，同时直接打开 DSH 自己的「设置」窗口。

> 只支持 **Windows 桌面端**（`DeepSeek Harness.exe`）。它只挂左下角账号行，不碰标题栏；标题栏的「菜单」按钮在另一个插件 [`dsh-menu`](https://github.com/Jackson-118/dsh-menu) 里，两者互不依赖，可以分别装。

## 装

```bash
dsh plugin --profile desktop add @manbaout-08/dsh-setting
```

或者在插件市场的「发现」里搜 `dsh-setting`。

装完重启一次 DSH，左下角账号行右边就会出现齿轮。

## 它做了什么

- 齿轮挂在账号行（头像 + 名字）内部、右对齐，28×28 点击区、18px 图标；图标取透明底齿轮原图内联进客户端，不新增请求；深色主题自动反相，侧栏收窄到只剩图标时自动隐藏。
- 点击时图标先向左压 11°（按下触感），松手后按 `0 → -40°（17%）→ 720°` 的曲线借惯性转两圈，总时长 `1.75s`；`prefers-reduced-motion` 时跳过旋转。
- 动画走到右转段（约 520ms）时直接调用设置外壳的 `openSettings`，不经过左下角的账号菜单，也不会额外注册快捷键——DSH 本来就有的 `Ctrl+,` 仍然有效。设置已经打开时重复点击不会叠出第二个窗口。
- 鼠标悬停 500ms 后显示和 DSH 原生一致的深色圆角提示：`#2c2c2e` 底、13px 白字、8px 圆角，右侧是 `#525254` 的 `Ctrl + ,` 快捷键胶囊。齿轮在窗口底部，提示自动翻到按钮上方并避开侧栏裁剪；点击或按下立刻收起，设置打开期间不显示，关闭后也不残留。
- 账号行被侧栏重建时按 800ms 周期重新挂回齿轮，不依赖一次性的 DOM 引用。

## 设置怎么打开的

不跳插件页，也不自己造设置界面：客户端从账号菜单组件自己的 React props 里取到 DSH 设置外壳的 `openSettings` 直接调用，设置窗口马上弹出，中间不会先闪一下账号菜单。只有读不到壳的 React 入口时（比如以后的构建方式变了），才退回「点账号行 → 点设置」的手势。

## 和 dsh-menu 的关系

1.5.1 之前齿轮和标题栏「菜单」在同一个包（dsh-menu）里。现在拆开：

- `dsh-menu`：标题栏「菜单」按钮（重启 DSH / 资源占用 / 设置）。
- `dsh-setting`：本插件，左下角设置齿轮。

两个都装就是原来的完整体验；只装其中一个也各自独立可用。

## Compatibility

- DSH `>=0.2.0-rc.2 <0.3.0`
- profile: `desktop`
- Node `>=20.18`

## License

MIT

---

A settings gear beside the DSH sidebar account row: a 28×28 button that presses in, spins with inertia, and opens the app's own native settings window via the shell's `openSettings` (fallback: replay the account-menu gesture). A native-style dark tooltip with the `Ctrl+,` chip appears after a 500ms hover. Split out of dsh-menu so the title-bar menu and the gear ship as two independent plugins. Windows desktop only.
