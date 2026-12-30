import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { runInNewContext } from "node:vm"

const source = readFileSync(new URL("../client.js", import.meta.url), "utf8")
const key = "dsh-sidebar-pins.unpinned.v1"

function load(data, module = "@deepseek-ai/dsh-client-ui-sidebar", entries = []) {
  let plugin, onChange, dispose, config
  const ids = new Set()
  const panels = { getSnapshot: () => [{ id: "plugins" }, { id: "plugin1" }, { id: "plugin2" }] }
  const writes = []
  const window = {
    __ModuleLoader__: { load: def => { plugin = def } },
    localStorage: { getItem: k => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); writes.push(v) } }
  }
  runInNewContext(source, { window, console: { warn() {} } })
  assert.equal(plugin.id, "dsh-remember-sidebar-pins")
  const sidebar = {
    hooks: { panels, entryPins: {
      getSnapshot: () => [...ids],
      subscribe(fn) { onChange = fn; return () => { onChange = undefined } }
    } },
    setPinned(id, pin) {
      if (pin) ids.delete(id)
      else ids.add(id)
      onChange?.()
    }
  }
  plugin.factory(() => ({})).apply({ effect: fn => fn(), locale: { register() {} }, slots: {
    entriesOfSlot(name) {
      if (name === "sidebar.panellist") return entries
      assert.equal(name, "sidebar")
      return [{ module, inject: () => sidebar }]
    },
    inject(name, attach) {
      if (name === "plugins.bundle.config") return attach()
      assert.equal(name, "sidebar.panellist.actions")
      dispose = attach()
    },
    register(options, view) {
      assert.equal(options.name, "plugins.bundle.config")
      assert.equal(options.key, plugin.id)
      assert.equal(typeof view, "function")
      config = options.inject()
      return () => { config = undefined }
    }
  } })
  return { ids, set: sidebar.setPinned, dispose, writes, get config() { return config } }
}

test("unpin, reload, re-pin and reload again", () => {
  const data = new Map()
  const first = load(data)
  first.set("plugin1", false)
  first.set("plugin2", false)
  first.dispose()
  first.set("plugin1", true)
  const second = load(data)
  assert.deepEqual([...second.ids], ["plugin1", "plugin2"])
  second.set("plugin2", true)
  assert.deepEqual([...load(data).ids], ["plugin1"])
  second.set("plugin1", true)
  assert.equal(data.get(key), "[]")
})

test("restore pre-rename preferences without hiding Plugins or touching other keys", () => {
  const data = new Map([[key, '["plugins","late","late"]'], ["unrelated", "kept"]])
  assert.deepEqual([...load(data).ids], ["late"])
  assert.equal(data.get("unrelated"), "kept")
  assert.equal(data.size, 2)
})

test("resolve like-named tools by panel ID and keep scoped package names intact", () => {
  const entries = [
    { options: { id: "plugin2", label: "工具" }, module: "@demo/tool" },
    { options: { id: "plugin1", label: "工具" }, module: "tool" }
  ]
  const app = load(new Map(), undefined, entries)
  const packages = app.config.getPackages()
  assert.equal(packages.get("plugin1"), "tool")
  assert.equal(packages.get("plugin2"), "@demo/tool")
  entries[0].module = "@other/tool"
  entries.pop()
  assert.deepEqual(Object.fromEntries(app.config.getPackages()), { plugin2: "@other/tool" })
  assert.deepEqual(app.writes, [])
})

test("batch changes save once, share native state and preserve unselected and unavailable IDs", () => {
  const data = new Map([[key, '["plugin1","removed"]']])
  const app = load(data)
  app.writes.length = 0
  assert.ok(app.config.update(["plugin1", "plugin2"], false))
  assert.deepEqual(app.writes, ['["plugin1","removed","plugin2"]'])
  app.config.update(["plugin1"], true)
  assert.deepEqual([...app.ids], ["removed", "plugin2"])
  app.set("plugin2", true)
  assert.deepEqual(app.config.hooks.entryPins.getSnapshot(), ["removed"])
  app.dispose()
  assert.equal(app.config, undefined)
  assert.deepEqual([...load(data).ids], ["removed"])
})

test("reset clears all unpinned IDs, including absent panels, and only this plugin's preference", () => {
  const data = new Map([[key, '["plugin2","removed","plugin1"]'], ["another", "kept"]])
  const app = load(data)
  app.writes.length = 0
  assert.ok(app.config.reset())
  assert.deepEqual(app.writes, ["[]"])
  assert.equal(app.ids.size, 0)
  assert.equal(data.get("another"), "kept")
  assert.equal(load(data).ids.size, 0)
})

test("ignore malformed data, unavailable storage and replacement sidebars", () => {
  for (const raw of ["{", "null", '[42]', '[""]']) {
    assert.equal(load(new Map([[key, raw]])).ids.size, 0)
  }
  const denied = () => { throw Error("unavailable") }
  const active = load({get: denied, set: denied})
  active.set("plugin3", false)
  assert.ok(active.ids.has("plugin3"))
  assert.equal(active.config.reset(), false)
  const data = new Map([[key, '["plugin2"]']])
  const other = load(data, "custom-sidebar")
  other.set("plugin3", false)
  assert.equal(data.get(key), '["plugin2"]')
})
