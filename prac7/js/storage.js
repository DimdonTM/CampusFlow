const KEY = "project-hub:v1"

function isValidProject(project) {
  if (
    !project ||
    typeof project.id !== "string" ||
    project.id.trim() === "" ||
    typeof project.title !== "string" ||
    typeof project.description !== "string" ||
    !Number.isInteger(project.progress)
  ) {
    return false
  }

  const { status, progress } = project

  return (
    (status === "new" && progress === 0) ||
    (status === "in_progress" && progress >= 1 && progress <= 99) ||
    (status === "done" && progress === 100)
  )
}

export function areValidProjects(projects) {
  return (
    Array.isArray(projects) &&
    projects.every(isValidProject) &&
    new Set(projects.map(project => project.id)).size === projects.length
  )
}

export function readStorage() {
  try {
    const raw = localStorage.getItem(KEY)

    if (raw === null) {
      return { data: null, warning: "" }
    }

    const data = JSON.parse(raw)

    if (
      !data ||
      !areValidProjects(data.projects) ||
      ![null, "light", "dark"].includes(data.theme)
    ) {
      throw new Error("Некорректные данные в хранилище")
    }

    return { data, warning: "" }
  } catch {
    return {
      data: null,
      warning: "Не удалось прочитать сохранённые данные. Загружаю исходный список.",
    }
  }
}

export function writeStorage(projects, theme) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ projects, theme }))
    return true
  } catch {
    return false
  }
}