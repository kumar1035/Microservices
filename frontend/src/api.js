const USER_API = import.meta.env.VITE_USER_API || 'http://localhost:3001'
const TASK_API = import.meta.env.VITE_TASK_API || 'http://localhost:3002'
const NOTIFICATION_API = import.meta.env.VITE_NOTIFICATION_API || 'http://localhost:3003'

async function request(url, options) {
  const res = await fetch(url, options)
  if (!res.ok) {
    throw new Error(`request to ${url} failed with status ${res.status}`)
  }
  return res.json()
}

export const usersApi = {
  list: () => request(`${USER_API}/users`),
  create: (user) =>
    request(`${USER_API}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    })
}

export const tasksApi = {
  list: () => request(`${TASK_API}/task`),
  create: (task) =>
    request(`${TASK_API}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task)
    })
}

export const notificationsApi = {
  list: () => request(`${NOTIFICATION_API}/notifications`)
}
