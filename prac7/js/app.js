import { render, renderTheme } from "./render.js"
import { areValidProjects, readStorage, writeStorage } from "./storage.js"
import { state, addProject, changeStatus, removeProject } from "./state.js"

async function loadProjects() {
  state.phase = "loading"
  render()

  const { data, warning } = readStorage()
  state.storageWarning = warning

  if (data) {
    state.projects = data.projects
    state.theme = data.theme
    state.phase = "success"
    render()
    return
  }

  try {
    const response = await fetch("./data/projects.json")

    if (!response.ok) {
      throw new Error("Не удалось загрузить файл проектов")
    }

    const projects = await response.json()

    if (!areValidProjects(projects)) {
      throw new Error("Некорректные данные в файле проектов")
    }

    state.projects = projects
    state.phase = "success"
  } catch {
    state.phase = "error"
  }

  render()
}

function saveState() {
  state.storageWarning = writeStorage(state.projects, state.theme)
    ? ""
    : "Не удалось сохранить изменения. Они доступны до перезагрузки."
}

const queryInput = document.querySelector("#query")
const statusFilter = document.querySelector("#filter")
const sortSelect = document.querySelector("#sort")
const resetButton = document.querySelector("#reset")

queryInput.addEventListener("input", () => {
  state.query = queryInput.value
  render()
})

statusFilter.addEventListener("change", () => {
  state.filter = statusFilter.value
  render()
})

sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value
  render()
})

function resetFilters() {
  state.query = ""
  state.filter = "all"
  queryInput.value = state.query
  statusFilter.value = state.filter
}

resetButton.addEventListener("click", () => {
  resetFilters()
  render()
  queryInput.focus()
})

const addButton = document.querySelector("#add")
const dialog = document.querySelector("#dialog")
const form = document.querySelector("#form")
const formError = document.querySelector("#form-error")
const cancelButton = document.querySelector("#cancel")
const titleInput = form.elements.namedItem("title")
const descriptionInput = form.elements.namedItem("description")

addButton.addEventListener("click", () => {
  form.reset()
  formError.textContent = ""
  dialog.showModal()
})

cancelButton.addEventListener("click", () => {
  dialog.close()
})

dialog.addEventListener("close", () => {
  addButton.focus()
})

form.addEventListener("submit", event => {
  event.preventDefault()

  const title = titleInput.value.trim()
  const description = descriptionInput.value.trim()

  if (title.length < 3 || title.length > 80) {
    formError.textContent = "Введите название от 3 до 80 символов."
    titleInput.focus()
    return
  }

  if (description.length < 5 || description.length > 240) {
    formError.textContent = "Введите описание от 5 до 240 символов."
    descriptionInput.focus()
    return
  }

  addProject(title, description)
  saveState()
  resetFilters()
  form.reset()
  dialog.close()
  render()
})

const projectsList = document.querySelector("#projects")

function renderAndFocusCard(oldCard, action) {
  const index = Array.from(projectsList.children).indexOf(oldCard)
  render()

  const cards = Array.from(projectsList.children)
  const sameCard = cards.find(card => card.dataset.id === oldCard.dataset.id)
  const card = sameCard ?? cards[Math.min(index, cards.length - 1)]
  const control = card?.querySelector(`[data-action=${action}]`) ?? addButton
  control.focus()
}

projectsList.addEventListener("change", event => {
  const select = event.target.closest("select[data-action=status]")

  if (!select || !projectsList.contains(select)) {
    return
  }

  const card = select.closest(".project")
  changeStatus(card.dataset.id, select.value)
  saveState()
  renderAndFocusCard(card, "status")
})

projectsList.addEventListener("click", event => {
  const button = event.target.closest("button[data-action=delete]")

  if (!button || !projectsList.contains(button)) {
    return
  }

  const card = button.closest(".project")

  if (!window.confirm("Удалить этот проект?")) {
    return
  }

  removeProject(card.dataset.id)
  saveState()
  renderAndFocusCard(card, "delete")
})

const themeButton = document.querySelector("#theme")
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")

state.systemTheme = systemTheme.matches ? "dark" : "light"

systemTheme.addEventListener("change", event => {
  state.systemTheme = event.matches ? "dark" : "light"

  if (state.theme === null) {
    renderTheme()
  }
})

themeButton.addEventListener("click", () => {
  const activeTheme = state.theme ?? state.systemTheme
  state.theme = activeTheme === "dark" ? "light" : "dark"
  saveState()
  render()
})

document.querySelector("#retry").addEventListener("click", loadProjects)
loadProjects()