# DSH Remember Sidebar Pins

[简体中文](https://github.com/Scienmicroit/dsh-remember-sidebar-pins#readme) · [Interactive demo](https://scienmicroit.github.io/dsh-remember-sidebar-pins/?lang=en) · [npm](https://www.npmjs.com/package/dsh-remember-sidebar-pins) · [Releases](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/releases)

Keep the same tools in the left sidebar of DeepSeek Harness across restarts. In the interactive demo, leave only Plugin 3 pinned and move the other six tools to More. Simulate a restart to see Plugin 3 stay in the sidebar.

## Install

In DeepSeek Harness Desktop, open **Plugins → Add plugin**, paste the package name below, then install and enable **DSH Remember Sidebar Pins**.

```text
dsh-remember-sidebar-pins
```

You can also download the `.tgz` package from [GitHub Releases](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/releases) and enter its absolute path in Add plugin. Keep the archive if you install from a local file.

## Use the native pin controls

1. Hover over a tool in the left sidebar and unpin it. You can still open it from More.
2. To bring a tool back, click the pin next to it in More. Opening a tool leaves its pin state unchanged.
3. Quit the desktop app completely and reopen it. The plugin restores your choices when it loads. DSH controls the order and keeps the Plugins entry visible.

There is no extra settings panel. The plugin leaves pinned chats, workspaces and the right sidebar alone.

## Storage and reset

The plugin saves only unpinned panel IDs in the app's `localStorage`, under `dsh-sidebar-pins.unpinned.v1`. Sessions and workspaces that use the same local storage share this preference. The plugin has no runtime dependencies, reads no chat content and sends no data to external services.

**Disabling or uninstalling v0.1.0 leaves the saved preference in local storage.** Restarting with the plugin disabled restores the default DSH layout. Re-enabling the plugin restores your choices. To reset the preference, pin every tool in More while the plugin is enabled.

If you used the earlier local package `dsh-sidebar-pins`, disable it before enabling this package. They share the same storage key.

## Compatibility

This independent plugin was tested with sidebar components from DeepSeek Harness Desktop `0.4.0-rc.1`. It uses the internal `hooks.entryPins` and `setPinned` interfaces, which may change in future DSH versions. Please include your DSH version and steps to reproduce when [reporting an issue](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/issues).
