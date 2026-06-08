import { useEffect, useState } from 'react'
import { usersApi } from '../api.js'
import StatusBanner from '../components/StatusBanner.jsx'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ name: '', email: '' })
  const [submitting, setSubmitting] = useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      setUsers(await usersApi.list())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await usersApi.create(form)
      setForm({ name: '', email: '' })
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="page-title">Users</h1>
      <p className="page-subtitle">Backed by user-service (port 3001) and a MongoDB <code>users</code> collection.</p>

      <div className="card">
        <h2 className="card-title">Add a user</h2>
        <form className="form-row" onSubmit={handleSubmit}>
          <input
            className="input"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className="input"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Adding…' : 'Add user'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2 className="card-title">All users</h2>
        <StatusBanner loading={loading} error={error} />
        {!loading && !error && (
          users.length === 0 ? (
            <p className="empty-state">No users yet — add one above.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>ID</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td className="muted">{user._id}</td>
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
