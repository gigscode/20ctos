import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { adminSessionCookie, isAdminAuthConfigured, isValidAdminSession } from '@/lib/admin-auth'
import AdminDashboard, { type WorkbookDownload } from './response-dashboard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Workbook downloads | Admin',
  robots: { index: false, follow: false },
}

const pageSize = 1000
const updatesFilterValues = ['opted_in', 'not_opted_in'] as const
type UpdatesFilter = (typeof updatesFilterValues)[number]

type SearchParams = Promise<{
  updates?: string
  from?: string
  to?: string
}>

let _supabase: SupabaseClient | null = null
function getSupabase(): SupabaseClient | null {
  const supabaseUrl = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceRoleKey) return null
  if (!_supabase) {
    _supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
    })
  }
  return _supabase
}

function validDate(value: string | undefined): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)))
}

function nextDay(value: string) {
  const date = new Date(`${value}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString()
}

async function loadDownloads(filters: { updates?: UpdatesFilter; from?: string; to?: string }) {
  const supabase = getSupabase()
  if (!supabase) {
    return {
      downloads: [],
      error: 'Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to the server environment to load private downloads.',
    }
  }

  const downloads: WorkbookDownload[] = []

  for (let offset = 0; ; offset += pageSize) {
    let query = supabase
      .from('workbook_downloads')
      .select('id, created_at, first_name, email, email_updates_consent')
      .order('created_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (filters.updates === 'opted_in') query = query.eq('email_updates_consent', true)
    if (filters.updates === 'not_opted_in') query = query.eq('email_updates_consent', false)
    if (filters.from) query = query.gte('created_at', `${filters.from}T00:00:00.000Z`)
    if (filters.to) query = query.lt('created_at', nextDay(filters.to))

    const { data, error } = await query
    if (error) {
      console.error('Admin dashboard could not load workbook downloads:', error.message)
      return {
        downloads: [],
        error: 'We could not load the workbook downloads. Check the database setup and try again.',
      }
    }

    const page = (data ?? []) as WorkbookDownload[]
    downloads.push(...page)
    if (page.length < pageSize) break
  }

  return { downloads, error: '' }
}

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const token = (await cookies()).get(adminSessionCookie)?.value
  if (!isAdminAuthConfigured() || !isValidAdminSession(token)) redirect('/admin/login')

  const params = await searchParams
  const updates = updatesFilterValues.find((item) => item === params.updates)
  const from = validDate(params.from) ? params.from : undefined
  const to = validDate(params.to) ? params.to : undefined
  const filters = { updates, from, to }
  const { downloads, error } = await loadDownloads(filters)

  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setUTCHours(0, 0, 0, 0)
  weekStart.setUTCDate(weekStart.getUTCDate() - 6 * 7 - ((weekStart.getUTCDay() + 6) % 7))
  const weekCounts = Array.from({ length: 7 }, () => 0)
  for (const download of downloads) {
    const date = new Date(download.created_at)
    const week = Math.floor((date.getTime() - weekStart.getTime()) / (7 * 24 * 60 * 60 * 1000))
    if (week >= 0 && week < weekCounts.length) weekCounts[week] += 1
  }

  return <AdminDashboard downloads={downloads} error={error} filters={filters} weekCounts={weekCounts} />
}
