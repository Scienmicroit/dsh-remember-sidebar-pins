window.__ModuleLoader__.load({
  id: "dsh-remember-sidebar-pins",
  factory(require) {
    const { createElement: h, Fragment, useState, useEffect } = require("react")
    const { Button, Checkbox, Switch, Modal } = require("@deepseek-ai/dsh-client-ui-primitives/client")
    const name = "dsh-remember-sidebar-pins"
    const key = "dsh-sidebar-pins.unpinned.v1"
    const panelSlot = "sidebar.panellist"
    const messages = {
      zh: {
        title: "左侧栏固定项", count: "已固定 {n} / {total}", plugin: "插件名称", pinned: "固定到侧栏",
        on: "开启", off: "关闭", toggle: "将{label}固定到侧栏", empty: "暂无可固定的侧栏项",
        entryId: "入口 ID · {id}",
        all: "全选", none: "全不选", selected: "已选 {n} 项", pin: "固定", unpin: "取消固定",
        defaults: "恢复默认设置", confirmTitle: "恢复默认设置？",
        confirmText: "将固定所有入口（包括未勾选项），并清空取消固定列表和已卸载插件的残留记录。",
        cancel: "取消", close: "关闭", confirm: "确认恢复",
        failed: "侧栏已更新，但未能保存到本机。重启后可能丢失本次更改。"
      },
      en: {
        title: "Sidebar pins", count: "{n} / {total} pinned", plugin: "Plugin name", pinned: "Pin to sidebar",
        on: "On", off: "Off", toggle: "Pin {label} to sidebar", empty: "No pinnable sidebar items",
        entryId: "Entry ID · {id}",
        all: "Select all", none: "Deselect all", selected: "{n} selected", pin: "Pin", unpin: "Unpin",
        defaults: "Restore defaults", confirmTitle: "Restore default sidebar pins?",
        confirmText: "This will pin every tool, including unselected ones, and clear the saved list of unpinned IDs, including those of uninstalled plugins.",
        cancel: "Cancel", close: "Close", confirm: "Restore defaults",
        failed: "The sidebar changed, but your preferences could not be saved. Changes may be lost on restart."
      }
    }

    function Settings({ t, usePanels, useEntryPins, usePanelVersion, getPackages, update, reset }) {
      const panels = usePanels(value => value)
      const hidden = useEntryPins(value => value)
      // A new owner can take over the same panel ID without changing its label.
      const packages = usePanelVersion(getPackages)
      const [selection, select] = useState([])
      const [confirming, confirm] = useState(false)
      const [failed, setFailed] = useState(false)
      const rows = panels.filter(panel => panel.id !== "plugins")
      const selected = rows.filter(row => selection.includes(row.id))
      const pinned = row => !hidden.includes(row.id)

      // A removed launcher must not stay selected if it is registered again.
      useEffect(() => {
        select(ids => ids.filter(id => panels.some(panel => panel.id === id)))
      }, [panels])

      function batch(wantPinned) {
        setFailed(!update(selected.map(row => row.id), wantPinned))
      }

      function restore() {
        setFailed(!reset())
        select([])
        confirm(false)
      }

      function row({ id, label }) {
        const checked = selection.includes(id)
        const active = !hidden.includes(id)
        const detail = packages.get(id) || t("entryId", { id })
        return h("tr", { key: id, "data-selected": checked || undefined },
          h("td", null, h(Checkbox, {
            label: h(Fragment, null, label, h("small", { className: "pin-package", dir: "ltr" }, detail)),
            checked,
            onChange: next => select(ids => next ? [...ids, id] : ids.filter(item => item !== id))
          })),
          h("td", null, h("div", { className: "pin-state" },
            h(Switch, {
              label: t("toggle", { label }) + " · " + detail, checked: active,
              onChange: next => setFailed(!update([id], next))
            }),
            h("span", { "aria-hidden": true }, t(active ? "on" : "off"))
          ))
        )
      }

      return h("div", { className: "dsh-remember-pins" },
        h("div", { className: "pin-toolbar" },
          h("div", { className: "pin-group" },
            h("h4", null, t("title")),
            h("span", { role: "status" }, t("count", { n: rows.filter(pinned).length, total: rows.length }))
          ),
          h(Button, { variant: "outline", size: "sm", "aria-haspopup": "dialog", onClick: () => confirm(true) }, t("defaults"))
        ),
        h("table", { "aria-label": t("title") },
          h("thead", null, h("tr", null,
            h("th", { scope: "col" }, t("plugin")),
            h("th", { scope: "col" }, t("pinned"))
          )),
          h("tbody", null, rows.length ? rows.map(row) : h("tr", null, h("td", { colSpan: 2 }, t("empty"))))
        ),
        h("div", { className: "pin-toolbar" },
          h("div", { className: "pin-group" },
            h(Button, { size: "sm", variant: "outline", disabled: selected.length === rows.length,
              onClick: () => select(rows.map(row => row.id)) }, t("all")),
            h(Button, { size: "sm", variant: "outline", disabled: !selected.length, onClick: () => select([]) }, t("none")),
            h("span", { role: "status" }, t("selected", { n: selected.length }))
          ),
          h("div", { className: "pin-group", role: "group", "aria-label": t("selected", { n: selected.length }) },
            h(Button, { size: "sm", variant: "primary", disabled: !selected.some(row => !pinned(row)), onClick: () => batch(true) }, t("pin")),
            h(Button, { size: "sm", variant: "outline", disabled: !selected.some(pinned), onClick: () => batch(false) }, t("unpin"))
          )
        ),
        failed && h("p", { role: "alert" }, t("failed")),
        confirming && h(Modal, {
          open: true, title: t("confirmTitle"), description: t("confirmText"),
          closeLabel: t("close"), onClose: () => confirm(false),
          footer: h(Fragment, null,
            h(Button, { variant: "outline", "data-modal-autofocus": true, onClick: () => confirm(false) }, t("cancel")),
            h(Button, { variant: "primary", onClick: restore }, t("confirm"))
          )
        })
      )
    }

    function attach(slots) {
      // The native sidebar declares this child slot once per sidebar lifetime.
      const entry = slots.entriesOfSlot("sidebar")[0]
      if (entry?.module !== "@deepseek-ai/dsh-client-ui-sidebar") return () => {}
      try {
        const sidebar = entry.inject()
        const { entryPins: pins, panels } = sidebar.hooks
        if (typeof sidebar.setPinned !== "function" || typeof pins.subscribe !== "function"
            || !Array.isArray(pins.getSnapshot())) throw new Error("Unsupported sidebar API")

        const save = () => {
          try {
            window.localStorage.setItem(key, JSON.stringify(pins.getSnapshot()))
            return true
          } catch (error) {
            console.warn("[dsh-remember-sidebar-pins] 无法保存侧栏选择", error)
            return false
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
        let editing = false
        const update = (ids, pinned) => {
          editing = true
          try {
            for (const id of ids) sidebar.setPinned(id, pinned)
          } finally {
            editing = false
          }
          return save()
        }
        const unsubscribe = pins.subscribe(() => { if (!editing) save() })
        if (!panels) return unsubscribe
        try {
          const unmount = slots.inject("plugins.bundle.config", () => slots.register({
            name: "plugins.bundle.config", key: name, locale: name,
            inject: () => ({
              hooks: {
                panels, entryPins: pins,
                panelVersion: {
                  subscribe: fn => slots.subscribe(panelSlot, fn),
                  getSnapshot: () => slots.getVersion(panelSlot)
                }
              },
              getPackages: () => new Map(slots.entriesOfSlot(panelSlot).map(entry => [entry.options.id, entry.module])),
              update,
              // The snapshot also contains IDs of plugins no longer installed.
              reset: () => update(pins.getSnapshot(), true)
            })
          }, Settings))
          return () => { unsubscribe(); unmount() }
        } catch (error) {
          console.warn("[dsh-remember-sidebar-pins] 设置页不可用，仍会保存侧栏选择", error)
          return unsubscribe
        }
      } catch (error) {
        console.warn("[dsh-remember-sidebar-pins] 当前侧栏接口不可用，已跳过", error)
        return () => {}
      }
    }

    return {
      inject: ["slots", "locale"],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(name, messages))
        ctx.slots.inject("sidebar.panellist.actions", () => attach(ctx.slots))
      }
    }
  },
  meta: () => ({ stylesheets: { "pins.css": { text: () => `
    .dsh-remember-pins { container-type: inline-size; color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 20px }
    .dsh-remember-pins :is(.pin-toolbar, .pin-group, .pin-state) { display: flex; align-items: center; flex-wrap: wrap; gap: 8px }
    .dsh-remember-pins .pin-toolbar { justify-content: space-between; gap: 12px }
    .dsh-remember-pins h4 { margin: 0; font-size: 15px; font-weight: 600 }
    .dsh-remember-pins [role=status] { color: var(--dsw-alias-label-secondary); font-size: 13px; font-variant-numeric: tabular-nums }
    .dsh-remember-pins table { width: 100%; table-layout: fixed; border-collapse: collapse; margin: 14px 0 16px }
    .dsh-remember-pins :is(th, td) { text-align: start; overflow-wrap: anywhere; padding: 10px 6px; border-bottom: 1px solid var(--dsw-alias-border-l2) }
    .dsh-remember-pins th { font-size: 13px; font-weight: 500; border-color: var(--dsw-alias-border-l3) }
    .dsh-remember-pins th:last-child { width: max(104px, 26cqi) }
    .dsh-remember-pins label { max-width: 100%; vertical-align: middle }
    .dsh-remember-pins .pin-package { display: block; margin-top: 1px; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 400; line-height: 16px; overflow-wrap: anywhere }
    .dsh-remember-pins tr[data-selected] { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, transparent) }
    .dsh-remember-pins .pin-state { --dsw-alias-brand-primary: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-label-secondary); font-size: 13px }
    .dsh-remember-pins [role=switch][aria-checked=true] + span { color: var(--dsw-alias-state-business-primary) }
  ` } } })
})
