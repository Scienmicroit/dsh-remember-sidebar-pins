const byId = id => document.getElementById(id)
const english = new URLSearchParams(location.search).get("lang") === "en"
const t = (zh, en) => english ? en : zh
if (english) {
  document.documentElement.lang = "en"
  document.title = "DSH Remember Sidebar Pins"
  for (const node of document.querySelectorAll("[data-en]")) node.textContent = node.dataset.en
  Object.assign(byId("language"), { href: "./", textContent: "中文", lang: "zh-CN", hreflang: "zh-CN" })
}

for (const button of document.querySelectorAll(".copy")) {
  const label = button.querySelector("span")
  const icon = button.querySelector("use")
  const original = label.textContent
  let timer
  button.addEventListener("click", async () => {
    const code = byId("package")
    try {
      await navigator.clipboard.writeText(code.textContent)
      label.textContent = t("已复制", "Copied")
      icon.setAttribute("href", "#check")
    } catch {
      code.scrollIntoView({ block: "center" })
      getSelection().selectAllChildren(code)
      label.textContent = t("请手动复制", "Copy manually")
    }
    clearTimeout(timer)
    timer = setTimeout(() => {
      label.textContent = original
      icon.setAttribute("href", "#copy")
    }, 2000)
  })
}

const items = [
  ["market", "插件市场", "Marketplace"],
  ["bot", "QQ 机器人", "QQ Bot"],
  ["clock", "自动化任务", "Scheduled Tasks"],
  ["daily", "考研每日一题", "Daily Question"],
  ["context", "上下文洞察", "Context Insights"],
  ["code", "代码评审", "Code Review"],
  ["memory", "记忆系统", "Memory"]
]
const tools = byId("tools")
const more = byId("overflow")
const menu = byId("menu")
const statusLine = byId("status")
const demo = document.querySelector(".demo")
const unpinned = new Set()

function expand(show) {
  menu.hidden = !show
  more.setAttribute("aria-expanded", String(show))
}

function render(restored = false) {
  tools.replaceChildren()
  menu.replaceChildren()
  for (const [id, zh, en] of items) {
    const name = t(zh, en)
    const hidden = unpinned.has(id)
    const button = document.createElement("button")
    button.className = "row"
    button.title = hidden ? t("固定", "Pin") : t("取消固定", "Unpin")
    button.setAttribute("aria-label", button.title + " " + name)
    button.innerHTML = `<svg aria-hidden="true"><use href="#${id}"/></svg>${name}<svg class="tilt" aria-hidden="true"><use href="#pin"/></svg>`
    button.onclick = event => {
      const index = [...button.parentNode.children].indexOf(button)
      if (hidden) unpinned.delete(id)
      else unpinned.add(id)
      render()
      if (!event.detail) {
        const buttons = (hidden ? menu : tools).children
        const next = buttons[index] || buttons[index - 1] || more
        next.focus()
      }
    }
    if (hidden) menu.append(button)
    else tools.append(button)
  }
  byId("count").textContent = unpinned.size || ""
  if (!unpinned.size) expand(false)
  const n = tools.childElementCount
  statusLine.textContent = restored
    ? t(`重启后仍固定 ${n} 项`, `${n} still pinned after restart`)
    : t(`已保存 ${n} 个固定项`, `Saved · ${n} pinned`)
}

more.onclick = () => {
  if (unpinned.size) expand(menu.hidden)
  else statusLine.textContent = t("全部已固定，试试取消一项", "Unpin a tool to put it here")
}

byId("reboot").onclick = () => {
  if (demo.classList.contains("restarting")) return
  document.querySelector(".sidebar").inert = true
  byId("reset").disabled = true
  demo.classList.add("restarting")
  statusLine.textContent = t("正在重启…", "Restarting…")
  expand(false)
  tools.replaceChildren()
  setTimeout(() => {
    render(true)
    demo.classList.remove("restarting")
    document.querySelector(".sidebar").inert = false
    byId("reset").disabled = false
  }, 720)
}

byId("reset").onclick = () => {
  unpinned.clear()
  render()
}
render()
