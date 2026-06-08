import { useEffect, useState } from 'react'
import { tasksApi, usersApi } from '../api.js'
import StatusBanner from '../components/StatusBanner.jsx'

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ title: '', description: '', userId: '' })
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const [taskList, userList] = await Promise.all([tasksApi.list(), usersApi.list()])
      setTasks(taskList)
      setUsers(userList)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function userName(userId) {
    const user = users.find((u) => u._id === userId)
    return user ? user.name : userId || '—'
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    setSubmitting(true)
    setError(null)
    setNotice(null)
    try {
      await tasksApi.create(form)
      setForm({ title: '', description: '', userId: '' })
      setNotice('Task created and published to the task-created queue.')
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="page-title">Tasks</h1>
      <p className="page-subtitle">
        Backed by task-service (port 3002). Each new task is saved to MongoDB and published to the{' '}
        <code>task-created</code> RabbitMQ queue for notification-service to consume.
      </p>

      <div className="card">
        <h2 className="card-title">Create a task</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <input
            className="input"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <select
            className="input"
            value={form.userId}
            onChange={(e) => setForm({ ...form, userId: e.target.value })}
          >
            <option value="">Assign to user (optional)</option>
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name}
              </option>
            ))}
          </select>
          <textarea
            className="input textarea"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create task'}
          </button>
        </form>
        {notice && <div className="banner banner-success">{notice}</div>}
      </div>

      <div className="card">
        <h2 className="card-title">All tasks</h2>
        <StatusBanner loading={loading} error={error} />
        {!loading && !error && (
          tasks.length === 0 ? (
            <p className="empty-state">No tasks yet — create one above.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Assigned to</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id}>
                    <td>{task.title}</td>
                    <td className="muted">{task.description || '—'}</td>
                    <td>{userName(task.userId)}</td>
                    <td className="muted">{task.createdAt ? new Date(task.createdAt).toLocaleString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </div>
    </div>
  )
}
