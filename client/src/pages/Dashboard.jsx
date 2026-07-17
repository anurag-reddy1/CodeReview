import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, ResponsiveContainer } from 'recharts'
import { useAnalytics } from '../hooks/useAnalytics'

const s = {
  h1: { color: '#1f2328', fontSize: 22, fontWeight: 600, marginBottom: 24 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 },
  card: { background: '#ffffff', border: '1px solid #d0d7de', borderRadius: 10, padding: 20 },
  stat: { color: '#1f2328', fontSize: 28, fontWeight: 700 },
  statLabel: { color: '#656d76', fontSize: 13, marginTop: 4 },
  section: { background: '#ffffff', border: '1px solid #d0d7de', borderRadius: 10, padding: 24, marginBottom: 24 },
  sectionTitle: { color: '#1f2328', fontSize: 16, fontWeight: 600, marginBottom: 16 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { color: '#656d76', fontSize: 12, textAlign: 'left', padding: '8px 0', borderBottom: '1px solid #d0d7de' },
  td: { color: '#1f2328', fontSize: 13, padding: '10px 0', borderBottom: '1px solid #eaeef2' },
}

const STATUS_COLORS = { open: '#0969da', inReview: '#9a6700', approved: '#1a7f37', rejected: '#cf222e' }

export default function Dashboard() {
  const { overview, activity, loading, error } = useAnalytics()
  if (loading) return <p style={{ color: '#656d76' }}>Loading analytics...</p>
  if (error) return <p style={{ color: '#cf222e' }}>{error}</p>

  const totalPRs = overview?.prByStatus?.reduce((sum, s) => sum + s.count, 0) || 0

  return (
    <div>
      <h1 style={s.h1}>Analytics Dashboard</h1>
      <div style={s.grid}>
        <div style={s.card}><div style={s.stat}>{totalPRs}</div><div style={s.statLabel}>Total Pull Requests</div></div>
        <div style={s.card}><div style={s.stat}>{overview?.avgComments ?? 0}</div><div style={s.statLabel}>Avg Comments per PR</div></div>
        {overview?.prByStatus?.map(({ status, count }) => (
          <div key={status} style={s.card}>
            <div style={{ ...s.stat, color: STATUS_COLORS[status] || '#1f2328' }}>{count}</div>
            <div style={s.statLabel}>{status.charAt(0).toUpperCase() + status.slice(1)} PRs</div>
          </div>
        ))}
      </div>

      <div style={s.section}>
        <div style={s.sectionTitle}>Pull Requests by Status</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={overview?.prByStatus || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eaeef2" />
            <XAxis dataKey="status" stroke="#656d76" tick={{ fill: '#656d76', fontSize: 12 }} />
            <YAxis stroke="#656d76" tick={{ fill: '#656d76', fontSize: 12 }} />
            <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #d0d7de', color: '#1f2328' }} />
            <Bar dataKey="count" fill="#0969da" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={s.section}>
        <div style={s.sectionTitle}>Pull Requests (Last 30 Days)</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={activity}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eaeef2" />
            <XAxis dataKey="date" stroke="#656d76" tick={{ fill: '#656d76', fontSize: 11 }} />
            <YAxis stroke="#656d76" tick={{ fill: '#656d76', fontSize: 12 }} />
            <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #d0d7de', color: '#1f2328' }} />
            <Line type="monotone" dataKey="count" stroke="#1a7f37" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {overview?.topReviewers?.length > 0 && (
        <div style={s.section}>
          <div style={s.sectionTitle}>Top Reviewers</div>
          <table style={s.table}>
            <thead><tr><th style={s.th}>Reviewer</th><th style={s.th}>Reviews</th></tr></thead>
            <tbody>
              {overview.topReviewers.map((r, i) => (
                <tr key={i}><td style={s.td}>{r.name} <span style={{ color: '#656d76' }}>({r.email})</span></td><td style={s.td}>{r.reviewCount}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
