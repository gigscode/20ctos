'use client'

import { useState } from 'react'
import { ArrowUpRight, Check, ChevronDown, LogOut, Users } from 'lucide-react'

export type WorkbookDownload = {
  id: string
  created_at: string
  first_name: string
  email: string
  email_updates_consent: boolean
}

type Filters = {
  updates?: string
  from?: string
  to?: string
}

function formatDate(value: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en', options).format(new Date(value))
}

function WeeklyTrend({ weekCounts }: { weekCounts: number[] }) {
  const counts = weekCounts
  const max = Math.max(1, ...counts)
  const points = counts.map((count, index) => `${22 + index * 43},${91 - (count / max) * 68}`).join(' ')
  const weeklyTotal = counts.reduce((sum, count) => sum + count, 0)

  return (
    <div className="admin-trend">
      <div className="admin-trend-summary">
        <strong>{weeklyTotal}</strong>
        <span>in the last 7 weeks</span>
      </div>
      <svg viewBox="0 0 280 112" role="img" aria-label={`Weekly downloads over the last seven weeks: ${counts.join(', ')}`}>
        <line x1="20" y1="92" x2="263" y2="92" />
        <line x1="20" y1="57" x2="263" y2="57" />
        <line x1="20" y1="22" x2="263" y2="22" />
        <polyline points={points} />
        {counts.map((count, index) => (
          <circle key={index} cx={22 + index * 43} cy={91 - (count / max) * 68} r="3.5">
            <title>{`${count} downloads`}</title>
          </circle>
        ))}
      </svg>
      <div className="admin-trend-labels">
        <span>7 weeks ago</span>
        <span>This week</span>
      </div>
    </div>
  )
}

export default function AdminDashboard({
  downloads,
  error,
  filters,
  weekCounts,
}: {
  downloads: WorkbookDownload[]
  error: string
  filters: Filters
  weekCounts: number[]
}) {
  const [logoutError, setLogoutError] = useState('')
  const updatesCount = downloads.filter((item) => item.email_updates_consent).length
  const newestDate = downloads[0]?.created_at
  const weeklyTotal = weekCounts.reduce((sum, count) => sum + count, 0)

  async function logout() {
    setLogoutError('')
    try {
      const response = await fetch('/api/admin/session', { method: 'DELETE' })
      if (!response.ok) throw new Error('We could not sign you out. Please try again.')
      window.location.assign('/admin/login')
    } catch (err) {
      setLogoutError(err instanceof Error ? err.message : 'We could not sign you out. Please try again.')
    }
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <a className="admin-wordmark" href="/admin">
          <span>WORKBOOK</span> / DOWNLOADS
        </a>
        <div className="admin-account">
          <span>
            <i /> PRIVATE DASHBOARD
          </span>
          <button type="button" onClick={logout}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </header>

      <div className="admin-content">
        <section className="admin-intro">
          <div>
            <p className="admin-eyebrow">FREE WORKBOOK</p>
            <h1>
              People building
              <br />
              <em>their offer.</em>
            </h1>
            <p className="admin-intro-copy">
              A private list of everyone who downloaded the 27-page workbook, along with their email update preference.
            </p>
          </div>
          <div className="admin-intro-aside">
            <span>TOTAL IN VIEW</span>
            <strong>{downloads.length}</strong>
            <small>
              {updatesCount} opted in to
              <br />
              email updates.
            </small>
          </div>
        </section>

        <form className="admin-filters" action="/admin" method="get">
          <div className="admin-filter-title">
            <span>EXPLORE DOWNLOADS</span>
            <small>
              {downloads.length} matching {downloads.length === 1 ? 'person' : 'people'}
            </small>
          </div>
          <label>
            From
            <input type="date" name="from" defaultValue={filters.from} />
          </label>
          <label>
            To
            <input type="date" name="to" defaultValue={filters.to} />
          </label>
          <label>
            Email updates
            <span className="admin-select-wrap">
              <select name="updates" defaultValue={filters.updates ?? ''}>
                <option value="">All requests</option>
                <option value="opted_in">Opted in</option>
                <option value="not_opted_in">Workbook only</option>
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </span>
          </label>
          <button type="submit">
            Apply filters <ArrowUpRight size={15} />
          </button>
          {(filters.from || filters.to || filters.updates) && (
            <a className="admin-clear-filter" href="/admin">
              Clear
            </a>
          )}
        </form>

        {logoutError && (
          <p className="admin-form-error" role="alert">
            {logoutError}
          </p>
        )}

        {error ? (
          <section className="admin-error-panel" role="alert">
            <strong>Dashboard unavailable</strong>
            <p>{error}</p>
          </section>
        ) : (
          <>
            <section className="admin-metrics" aria-label="Workbook download summary">
              <article className="admin-metric admin-metric-primary">
                <span>DOWNLOADS IN VIEW</span>
                <strong>{downloads.length}</strong>
                <small>
                  <Users size={14} /> Unique emails saved
                </small>
              </article>
              <article className="admin-metric">
                <span>EMAIL UPDATES</span>
                <strong>{downloads.length ? `${Math.round((updatesCount / downloads.length) * 100)}%` : '-'}</strong>
                <small>{updatesCount} opted in</small>
              </article>
              <article className="admin-metric">
                <span>LAST 7 WEEKS</span>
                <strong>{weeklyTotal}</strong>
                <small>Recent downloads</small>
              </article>
              <article className="admin-metric">
                <span>MOST RECENT</span>
                <strong className="admin-metric-date">
                  {newestDate ? formatDate(newestDate, { day: 'numeric', month: 'short' }) : '-'}
                </strong>
                <small>{newestDate ? formatDate(newestDate, { year: 'numeric' }) : 'No downloads yet'}</small>
              </article>
            </section>

            {downloads.length === 0 ? (
              <section className="admin-empty-state">
                <span>
                  <Users size={22} />
                </span>
                <h2>No workbook downloads in this view.</h2>
                <p>Try clearing a filter or check back after someone unlocks the workbook on the home page.</p>
              </section>
            ) : (
              <>
                <section className="admin-analysis-grid">
                  <article className="admin-panel admin-trend-panel" style={{ gridColumn: '1 / -1' }}>
                    <div className="admin-panel-heading">
                      <div>
                        <p className="admin-eyebrow">01 / MOMENTUM</p>
                        <h2>Downloads over time</h2>
                      </div>
                      <span className="admin-trend-mark">
                        <ArrowUpRight size={17} />
                      </span>
                    </div>
                    <WeeklyTrend weekCounts={weekCounts} />
                    <p className="admin-panel-note">A rolling view of the last seven weeks, based on saved workbook downloads.</p>
                  </article>
                </section>

                <section className="admin-responses-section">
                  <div className="admin-responses-heading">
                    <div>
                      <p className="admin-eyebrow">THE LIST</p>
                      <h2>Everyone who downloaded the workbook.</h2>
                      <p>Only email people updates when they ticked the optional updates box.</p>
                    </div>
                    <span>
                      <Check size={14} /> Emails are not sent to analytics
                    </span>
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-response-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>First name</th>
                          <th>Email</th>
                          <th>Email updates</th>
                        </tr>
                      </thead>
                      <tbody>
                        {downloads.map((item) => (
                          <tr key={item.id}>
                            <td>{formatDate(item.created_at)}</td>
                            <td>{item.first_name}</td>
                            <td>
                              <a href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a>
                            </td>
                            <td>
                              <span className="admin-audience-tag">
                                {item.email_updates_consent ? 'Opted in' : 'Workbook only'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </>
        )}

        <footer className="admin-footer">
          <span>FREE WORKBOOK / PRIVATE DOWNLOAD DATA</span>
          <span>
            {downloads.length} {downloads.length === 1 ? 'person' : 'people'} in this view
          </span>
        </footer>
      </div>
    </main>
  )
}
