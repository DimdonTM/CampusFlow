export const state = {
  projects: [],
  query: "",
  filter: "all",
  sort: "default",
  theme: null,
  systemTheme: "light",
  storageWarning: "",
  phase: "loading",
}

export function getVisibleProjects() {
  const query = state.query.trim().toLowerCase()

  const visible = state.projects.filter(({ title, description, status }) => {
    const matchesStatus = state.filter === "all" || status === state.filter
    const matchesQuery =
      title.toLowerCase().includes(query) || description.toLowerCase().includes(query)

    return matchesStatus && matchesQuery
  })

  if (state.sort === "title") {
    visible.sort((first, second) => first.title.localeCompare(second.title, "ru"))
  }

  if (state.sort === "progress") {
    visible.sort((first, second) => second.progress - first.progress)
  }

  return visible
}

export function getStats() {
  return {
    total: state.projects.length,
    working: state.projects.filter(({ status }) => status === "in_progress").length,
    done: state.projects.filter(({ status }) => status === "done").length,
  }
}

export function addProject(title, description) {
  state.projects.push({
    id: crypto.randomUUID(),
    title,
    description,
    status: "new",
    progress: 0,
  })
}

export function changeStatus(id, status) {
  const project = state.projects.find(item => item.id === id)

  if (!project) {
    return
  }

  if (status === "new") {
    project.progress = 0
  } else if (status === "done") {
    project.progress = 100
  } else if (status === "in_progress") {
    const hasProgress = project.progress >= 1 && project.progress <= 99
    project.progress = hasProgress ? project.progress : 50
  } else {
    return
  }

  project.status = status
}

export function removeProject(id) {
  state.projects = state.projects.filter(project => project.id !== id)
}
