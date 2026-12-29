import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { runInNewContext } from "node:vm"

const source = readFileSync(new URL("../client.js", import.meta.url), "utf8")
const key = "dsh-sidebar-pins.unpinned.v1"

function load(data, module = "@deepseek-ai/dsh-client-ui-sidebar") {
  let plugin, onChange, dispose
  const ids = new Set()
  const window = {
    __ModuleLoader__: { load: def => { plugin = def } },
    localStorage: { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
  }
  runInNewContext(source, { window, console: { warn() {} } })
  assert.equal(plugin.id, "dsh-remember-sidebar-pins")
  const sidebar = {
    hooks: { entryPins: {
      getSnapshot: () => [...ids],
      subscribe(fn) { onChange = fn; return () => { onChange = undefined } }
    } },
    setPinned(id, pin) {
      if (pin) ids.delete(id)
      else ids.add(id)
      onChange?.()
    }
  }
  plugin.factory().apply({ slots: {
    entriesOfSlot(name) {
      assert.equal(name, "sidebar")
      return [{ module, inject: () => sidebar }]
    },
    inject(name, attach) {
      assert.equal(name, "sidebar.panellist.actions")
      dispose = attach()
    }
  } })
  return { ids, set: sidebar.setPinned, dispose }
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

test("ignore malformed data, unavailable storage and replacement sidebars", () => {
  for (const raw of ["{", "null", '[42]', '[""]']) {
    assert.equal(load(new Map([[key, raw]])).ids.size, 0)
  }
  const denied = () => { throw Error("unavailable") }
  const active = load({get: denied, set: denied})
  active.set("plugin3", false)
  assert.ok(active.ids.has("plugin3"))
  const data = new Map([[key, '["plugin2"]']])
  const other = load(data, "custom-sidebar")
  other.set("plugin3", false)
  assert.equal(data.get(key), '["plugin2"]')
})
