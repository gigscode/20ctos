import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const maxBodyLength = 1000
const maxFirstNameLength = 100
const emailUniqueIndex = 'workbook_downloads_email_unique_idx'
const workbookPath = '/From-Trapped-Skill-to-Paid-Program-Workbook%20(1).pdf'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: 'This request could not be accepted.' }, { status: 403 })
  }

  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return NextResponse.json({ error: 'Send your details as a form submission.' }, { status: 415 })
  }

  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > maxBodyLength) {
    return NextResponse.json({ error: 'Your details are too long. Please shorten them and try again.' }, { status: 413 })
  }

  let rawBody: string
  try {
    rawBody = await request.text()
  } catch {
    return NextResponse.json({ error: 'We could not read your details. Please try again.' }, { status: 400 })
  }

  if (Buffer.byteLength(rawBody, 'utf8') > maxBodyLength) {
    return NextResponse.json({ error: 'Your details are too long. Please shorten them and try again.' }, { status: 413 })
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'We could not read your details. Please try again.' }, { status: 400 })
  }

  if (!isRecord(body)) {
    return NextResponse.json({ error: 'Please check your details and try again.' }, { status: 400 })
  }

  const rawFirstName = body.firstName
  const rawEmail = body.email
  const emailUpdatesConsent = body.emailUpdatesConsent

  if (typeof rawFirstName !== 'string') {
    return NextResponse.json({ error: 'Please enter your first name.' }, { status: 400 })
  }

  const firstName = rawFirstName.trim()
  if (firstName.length < 1 || firstName.length > maxFirstNameLength) {
    return NextResponse.json({ error: 'Please enter your first name (up to 100 characters).' }, { status: 400 })
  }

  if (typeof rawEmail !== 'string') {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  const email = rawEmail.trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  if (typeof emailUpdatesConsent !== 'boolean') {
    return NextResponse.json({ error: 'Please check your email update preference.' }, { status: 400 })
  }

  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Workbook download could not be saved because Supabase is not configured.')
    return NextResponse.json(
      { error: 'Saving is not available right now. Please try again in a little while.' },
      { status: 503 },
    )
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
    })

    const { error } = await supabase.from('workbook_downloads').insert({
      first_name: firstName,
      email,
      email_updates_consent: emailUpdatesConsent,
    })

    if (error) {
      if (error.code === '23505' && error.message.includes(emailUniqueIndex)) {
        return NextResponse.json(
          { ok: true, alreadyRequested: true, downloadUrl: workbookPath },
          { status: 200 },
        )
      }

      console.error('Supabase could not save workbook download:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      })

      if (['23502', '23514', '42501', '42703', 'PGRST204', 'PGRST205'].includes(error.code)) {
        return NextResponse.json(
          { error: 'Workbook saving is not set up yet. Please try again later.' },
          { status: 503 },
        )
      }

      return NextResponse.json(
        { error: 'We could not save your details right now. Please try again.' },
        { status: 503 },
      )
    }
  } catch (error) {
    console.error('Supabase workbook download failed:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json(
      { error: 'We could not save your details right now. Please try again.' },
      { status: 503 },
    )
  }

  return NextResponse.json({ ok: true, alreadyRequested: false, downloadUrl: workbookPath }, { status: 201 })
}
