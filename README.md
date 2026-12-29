# DSH 保存左侧栏固定项

**DSH Remember Sidebar Pins** · [English](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/blob/main/README.en.md) · [交互演示](https://scienmicroit.github.io/dsh-remember-sidebar-pins/) · [npm](https://www.npmjs.com/package/dsh-remember-sidebar-pins) · [发布记录](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/releases)

让 DeepSeek Harness 记住你把哪些功能留在左侧栏，哪些收进了「更多」。在交互演示中，试着只固定「插件3」，把其余六项收进「更多」。模拟重启后，侧栏里仍然只有「插件3」和常驻入口。

## 安装

在 DeepSeek Harness 桌面版打开 **插件 → 添加插件**，粘贴下方包名，安装并启用 **DSH 保存左侧栏固定项**。

```text
dsh-remember-sidebar-pins
```

也可以从 [GitHub Releases](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/releases) 下载 `.tgz`，在「添加插件」里填入文件的绝对路径。如果使用本地安装包，请保留该文件。

## 使用

1. 将指针移到左侧栏的功能项上，点击图钉取消固定。该功能仍能从「更多」打开。
2. 要把它移回侧栏，打开「更多」，点击对应的图钉。打开功能本身不会改变固定状态。
3. 完全退出并重开 DSH。插件加载后会恢复选择。常驻的「插件」入口及各项的排列顺序由 DSH 管理。

插件沿用原生按钮，没有额外的设置页面。它只管理左侧栏的功能入口，不改变会话置顶、工作区或右侧栏。

## 数据和重置

插件仅在当前应用的 `localStorage` 中保存取消固定的面板 ID，使用键 `dsh-sidebar-pins.unpinned.v1`。同一份本地存储中的会话和工作区共用设置。插件没有运行时依赖，不读取聊天记录，不向外部服务发送数据。

**停用或卸载 v0.1.0 后，本地记录仍会保留。** 完全退出并重新打开 DSH 后，侧栏会使用默认布局。再次启用插件（包括重装后启用）时，原来的选择会恢复。

如果安装过旧包 `dsh-sidebar-pins`，请先停用旧包。两个包共用同一个存储键，无需手动迁移。

### 清空取消固定的 ID 列表

**方法一 · 在侧栏重新固定（推荐）**

1. 保持本插件启用，打开左侧栏的「更多」。
2. 点击每个可固定项旁的图钉，把它们全部移回侧栏。
3. 完全退出并重新打开 DSH，确认这些入口仍在侧栏中。

通常，固定最后一项后，插件会把列表保存为 `[]`。如果之前卸载过某个插件，它的入口可能已从「更多」消失，列表里却仍有它的 ID。此时可用方法二清空列表。

**方法二 · 通过开发者工具重置**

先停用本插件。如果安装过旧包，也请将其停用，以免插件再次写入当前布局。在 **DSH 桌面版主窗口** 按 `F12` 打开开发者工具（macOS 也可从应用菜单打开），选择 **Console（控制台）**。下面两条命令只需执行一条。

**清空 ID 列表并保留存储键**

```js
localStorage.setItem('dsh-sidebar-pins.unpinned.v1', '[]')
```

**删除存储键及其记录**

```js
localStorage.removeItem('dsh-sidebar-pins.unpinned.v1')
```

执行后，完全退出并重新打开 DSH，再按需启用插件。两种操作都只影响这个存储键。**请勿使用 `localStorage.clear()` 或删除整个 LevelDB 目录**，以免清除 DSH 和其他插件的设置。

## 兼容性

独立开发的第三方插件。已用 DeepSeek Harness 桌面版 `0.4.0-rc.1` 的侧栏组件验证。插件使用内部接口 `hooks.entryPins` 和 `setPinned`，DSH 更新后可能需要适配。遇到问题时，请在 [Issues](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/issues) 提供 DSH 版本和复现步骤。
