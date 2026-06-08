export default function StatusBanner({ loading, error }) {
  if (error) {
    return <div className="banner banner-error">Couldn&apos;t reach the service: {error}</div>
  }
  if (loading) {
    return <div className="banner banner-loading">Loading…</div>
  }
  return null
}
