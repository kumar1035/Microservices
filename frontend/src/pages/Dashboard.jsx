import { useEffect, useState } from 'react'
import { usersApi, tasksApi, notificationsApi } from '../api.js'

function StatCard({ label, value, hint }) {
  return (
    <div className="card stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState({ users: null, tasks: null, notifications: null })
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const results = await Promise.allSettled([usersApi.list(), tasksApi.list(), notificationsApi.list()])
      if (cancelled) return

      const [users, tasks, notifications] = results
      setStats({
        users: users.status === 'fulfilled' ? users.value.length : 'unavailable',
        tasks: tasks.status === 'fulfilled' ? tasks.value.length : 'unavailable',
        notifications: notifications.status === 'fulfilled' ? notifications.value.length : 'unavailable'
      })

      const failed = results.find((r) => r.status === 'rejected')
      setError(failed ? failed.reason.message : null)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">
        A live snapshot of the three services. Tasks created here are published to RabbitMQ and consumed by the
        notification service in real time.
      </p>

      {error && <div className="banner banner-error">One or more services are unreachable: {error}</div>}

      <div className="stat-grid">
        <StatCard label="Total users" value={stats.users ?? '—'} hint="user-service · MongoDB" />
        <StatCard label="Total tasks" value={stats.tasks ?? '—'} hint="task-service · MongoDB + RabbitMQ" />
        <StatCard label="Recent notifications" value={stats.notifications ?? '—'} hint="notification-service · RabbitMQ consumer" />
      </div>

      <div className="card">
        <h2 className="card-title">How it fits together</h2>
        <ol className="flow-list">
          <li>The dashboard creates a user via <code>user-service</code> (port 3001), stored in MongoDB.</li>
          <li>A task is created via <code>task-service</code> (port 3002), saved to MongoDB and published to the <code>task-created</code> RabbitMQ queue.</li>
          <li><code>notification-service</code> (port 3003) consumes that queue and exposes the recent events here.</li>
        </ol>
      </div>
    </div>
  )
}
