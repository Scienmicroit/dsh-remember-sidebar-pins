# DSH 保存左侧栏固定项

**DSH Remember Sidebar Pins** · [English](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/blob/main/README.en.md) · [交互演示](https://scienmicroit.github.io/dsh-remember-sidebar-pins/) · [npm](https://www.npmjs.com/package/dsh-remember-sidebar-pins) · [发布记录](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/releases)

让 DeepSeek Harness 记住你把哪些功能留在左侧栏，哪些收进了「更多」。例如，你只想固定「自动化任务」，把另外六项收进「更多」。下次打开 DSH，插件加载后，左侧栏仍然只显示这一项和常驻入口。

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

**v0.1.0 停用或卸载后会保留本地记录。** 完全退出再启动后，停用状态下的 DSH 使用自己的默认布局。重新启用插件可以恢复选择。想清空选择时，在插件启用期间把「更多」中的功能全部重新固定即可。

如果安装过旧包 `dsh-sidebar-pins`，请先停用旧包。两个包共用同一个存储键，无需手动迁移。

## 兼容性

独立开发的第三方插件。已用 DeepSeek Harness 桌面版 `0.4.0-rc.1` 的侧栏组件验证。插件使用内部接口 `hooks.entryPins` 和 `setPinned`，DSH 更新后可能需要适配。遇到问题时，请在 [Issues](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/issues) 提供 DSH 版本和复现步骤。
