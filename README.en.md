# DSH Remember Sidebar Pins

[简体中文](https://github.com/Scienmicroit/dsh-remember-sidebar-pins#readme) · [Interactive demo](https://scienmicroit.github.io/dsh-remember-sidebar-pins/?lang=en) · [npm](https://www.npmjs.com/package/dsh-remember-sidebar-pins) · [Releases](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/releases)

Keep the same tools in the left sidebar of DeepSeek Harness across restarts. In the interactive demo, leave only Plugin 3 pinned and move the other six tools to More. Simulate a restart to see Plugin 3 stay in the sidebar.

## Install

Upgrading from `0.1.0` or `0.2.0` preserves your preferences. If you installed the earlier `dsh-sidebar-pins` package, disable it first so only one plugin writes to the shared storage key.

In DeepSeek Harness Desktop, open **Plugins → Add plugin**, paste the package name below, then install and enable **DSH Remember Sidebar Pins**.

```text
dsh-remember-sidebar-pins
```

You can also download the `.tgz` package from [GitHub Releases](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/releases) and enter its absolute path in Add plugin. Keep the archive if you install from a local file.

## Use the native pin controls

1. Hover over a tool in the left sidebar and unpin it. You can still open it from More.
2. To bring a tool back, click the pin next to it in More. Opening a tool leaves its pin state unchanged.
3. Quit the desktop app completely and reopen it. The plugin restores your choices when it loads. DSH controls the order and keeps the Plugins entry visible.

The plugin leaves pinned chats, workspaces and the right sidebar alone.

### Manage pins in Settings

Enable the plugin (version `0.2.0` or later) and open **Plugins → My plugins → DSH Remember Sidebar Pins → Settings**. The top count shows how many tools are pinned. The bottom count shows how many you selected.

Starting in `0.2.1`, the full package name appears in small gray text below each plugin name to help distinguish plugins with the same name. If DSH provides no package name, this line shows the **Entry ID** instead.

- Use a tool’s **switch** to change just that tool. The sidebar and the settings page stay in sync.
- Check the boxes next to the tools you want to change, then click **Pin** or **Unpin**. All other tools keep their current state.
- **Select all** and **Deselect all** only change the selection. To move all tools into More, choose **Select all** and then **Unpin**.
- To remove all saved preferences for sidebar pins, see [Clear the list of unpinned IDs](#clear-the-list-of-unpinned-ids).

## Storage and reset

The plugin saves only unpinned panel IDs in the app's `localStorage`, under `dsh-sidebar-pins.unpinned.v1`. Sessions and workspaces that use the same local storage share this preference. The plugin uses built-in DSH components, reads no chat content and sends no data to external services.

**Disabling or uninstalling the plugin leaves the saved preference in local storage.** Restarting with the plugin disabled restores the default DSH layout. Enabling the plugin again restores your choices, even after a reinstall.

Settings lists only available tools. When you uninstall a plugin, its tool disappears from the list. If it was unpinned, that preference will apply again after a reinstall unless you restore defaults.

### Clear the list of unpinned IDs

#### Version 0.2.0 and later — Restore defaults in Settings (recommended)

1. Enable the plugin and open **Plugins → My plugins → DSH Remember Sidebar Pins → Settings**.
2. Click **Restore defaults** in the upper right. You can leave all boxes unchecked.
3. Click **Restore defaults** again in the dialog to confirm. To keep your current settings, click **Cancel**, press `Esc`, or close the dialog.

All available tools return to the sidebar immediately and all checkboxes are cleared. No restart is needed. The plugin sets `dsh-sidebar-pins.unpinned.v1` to `[]`, keeping the key and removing every saved ID, including IDs of uninstalled plugins. Other settings stay intact.

**Deselect all** only clears the checkboxes. **Select all → Pin** affects only the tools currently listed and leaves IDs of uninstalled plugins in storage.

#### Version 0.1.0 — Manual reset

**Option 1 — Pin available tools again**

1. Leave this plugin enabled and open **More** in the left sidebar.
2. Click each available pin to move the tools back to the sidebar.
3. Quit DSH completely and reopen it. Check that the tools are still in the sidebar.

If every saved ID still has a corresponding tool, pinning the last one saves `[]`. If you uninstalled a plugin and its tool no longer appears in **More**, use option 2 to clear any remaining IDs.

**Option 2 — Reset the preference in Developer Tools**

Disable this plugin and any earlier copy so the current layout cannot be saved again. Focus the **main DSH desktop window** and press `F12` to open Developer Tools. On macOS you can also use the application menu. Select **Console** and run just one of the two commands below.

**Empty the ID list and keep the storage key**

```js
localStorage.setItem('dsh-sidebar-pins.unpinned.v1', '[]')
```

**Remove the storage key and its value**

```js
localStorage.removeItem('dsh-sidebar-pins.unpinned.v1')
```

Quit DSH completely and reopen it before enabling the plugin again. Both commands affect only this key. **Avoid `localStorage.clear()` and deleting the LevelDB directory.** Doing either can erase settings for DSH and other plugins.

## Compatibility

This independent plugin was tested with sidebar components from DeepSeek Harness Desktop `0.4.0-rc.1` and `0.4.0-rc.2`. It uses the internal `hooks.entryPins` and `setPinned` interfaces, which may change in future DSH versions. Please include your DSH version and steps to reproduce when [reporting an issue](https://github.com/Scienmicroit/dsh-remember-sidebar-pins/issues).
