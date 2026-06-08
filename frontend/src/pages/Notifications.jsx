import { useEffect, useRef, useState } from 'react'
import { notificationsApi } from '../api.js'
import StatusBanner from '../components/StatusBanner.jsx'

const POLL_INTERVAL_MS = 5000

export default function Notifications() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastPolled, setLastPolled] = useState(null)
  const timerRef = useRef(null)

  async function poll() {
    try {
      const data = await notificationsApi.list()
      setItems(data)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      setLastPolled(new Date())
    }
  }

  useEffect(() => {
    poll()
    timerRef.current = setInterval(poll, POLL_INTERVAL_MS)
    return () => clearInterval(timerRef.current)
  }, [])

  return (
    <div>
      <h1 className="page-title">Notifications</h1>
      <p className="page-subtitle">
        Live feed from notification-service (port 3003), which consumes the <code>task-created</code> RabbitMQ queue.
        This view polls every {POLL_INTERVAL_MS / 1000} seconds.
      </p>

      <div className="card">
        <div className="card-header-row">
          <h2 className="card-title">Recent task-created events</h2>
          {lastPolled && <span className="muted small">Last checked {lastPolled.toLocaleTimeString()}</span>}
        </div>
        <StatusBanner loading={loading} error={error} />
        {!loading && !error && (
          items.length === 0 ? (
            <p className="empty-state">No notifications yet — create a task to publish one to the queue.</p>
          ) : (
            <ul className="feed">
              {items.map((item, idx) => (
                <li key={`${item.taskId}-${idx}`} className="feed-item">
                  <div className="feed-dot" />
                  <div>
                    <div className="feed-title">New task created: {item.title}</div>
                    <div className="muted small">
                      task ID {item.taskId} · user {item.userId || 'unassigned'} · received{' '}
                      {item.receivedAt ? new Date(item.receivedAt).toLocaleString() : '—'}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )
        )}
      </div>
    </div>
  )
}
