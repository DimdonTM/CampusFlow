import { state, getVisibleProjects, getStats } from "./state.js"

const projectsList = document.querySelector("#projects")
const template = document.querySelector("#project-template")
const message = document.querySelector("#message")
const retryButton = document.querySelector("#retry")
const resetButton = document.querySelector("#reset")
const addButton = document.querySelector("#add")

const themeButton = document.querySelector("#theme")
const storageWarning = document.querySelector("#storage-warning")

export function renderTheme() {
  const theme = state.theme ?? state.systemTheme
  const isDark = theme === "dark"
  document.documentElement.dataset.theme = theme
  themeButton.textContent = isDark ? "Светлая тема" : "Тёмная тема"
  themeButton.setAttribute("aria-pressed", String(isDark))
}

export function render() {
  renderTheme()
  themeButton.disabled = state.phase !== "success"
  storageWarning.hidden = state.storageWarning === ""
  storageWarning.textContent = state.storageWarning
  projectsList.replaceChildren()
  retryButton.hidden = state.phase !== "error"
  resetButton.hidden = true
  addButton.disabled = state.phase !== "success"

  if (state.phase === "loading") {
    message.hidden = false
    message.textContent = "Загрузка проектов…"
    return
  }

  if (state.phase === "error") {
    message.hidden = false
    message.textContent = "Не удалось загрузить проекты."
    return
  }

  const { total, working, done } = getStats()
  document.querySelector("#total").textContent = total
  document.querySelector("#working").textContent = working
  document.querySelector("#done").textContent = done

  const visibleProjects = getVisibleProjects()
  const isEmpty = visibleProjects.length === 0
  const hasFilters = state.query.trim() !== "" || state.filter !== "all"

  message.hidden = !isEmpty
  message.textContent = hasFilters ? "Проекты не найдены." : "Проектов пока нет."
  resetButton.hidden = !isEmpty || !hasFilters

  for (const project of visibleProjects) {
    const card = template.content.cloneNode(true)

    card.querySelector(".project").dataset.id = project.id
    card.querySelector("h2").textContent = project.title
    card.querySelector("p").textContent = project.description
    card.querySelector("progress").value = project.progress
    card.querySelector(".percent").textContent = `${project.progress}%`
    card.querySelector("[data-action=status]").value = project.status

    projectsList.append(card)
  }
}