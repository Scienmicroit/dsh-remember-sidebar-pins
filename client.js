window.__ModuleLoader__.load({
  id: "dsh-remember-sidebar-pins",
  factory() {
    const key = "dsh-sidebar-pins.unpinned.v1"

    function attach(slots) {
      // The native sidebar declares this child slot once per sidebar lifetime.
      const entry = slots.entriesOfSlot("sidebar")[0]
      if (entry?.module !== "@deepseek-ai/dsh-client-ui-sidebar") return () => {}
      try {
        const sidebar = entry.inject()
        const pins = sidebar.hooks.entryPins
        if (typeof sidebar.setPinned !== "function" || typeof pins.subscribe !== "function"
            || !Array.isArray(pins.getSnapshot())) throw new Error("Unsupported sidebar API")

        const save = () => {
          try {
            window.localStorage.setItem(key, JSON.stringify(pins.getSnapshot()))
          } catch (error) {
            console.warn("[dsh-remember-sidebar-pins] 无法保存侧栏选择", error)
          }
        }

        try {
          const saved = JSON.parse(window.localStorage.getItem(key) ?? "[]")
          if (Array.isArray(saved) && saved.every(id => typeof id === "string" && id.length > 0)) {
            for (const id of new Set(saved)) if (id !== "plugins") sidebar.setPinned(id, false)
          }
        } catch (error) {
          console.warn("[dsh-remember-sidebar-pins] 无法恢复侧栏选择", error)
        }
        // Subscribe after restoring so startup never saves a partial list.
        if (pins.getSnapshot().length) save()
        return pins.subscribe(save)
      } catch (error) {
        console.warn("[dsh-remember-sidebar-pins] 当前侧栏接口不可用，已跳过", error)
        return () => {}
      }
    }

    return {
      inject: ["slots"],
      apply(ctx) {
        ctx.slots.inject("sidebar.panellist.actions", () => attach(ctx.slots))
      }
    }
  }
})
