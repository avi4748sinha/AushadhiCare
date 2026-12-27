const baseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const sessionKey = 'aushadhicare-admin-session'

export const sharedStoreConfigured = Boolean(baseUrl && anonKey)

function requireConfig() {
  if (!sharedStoreConfigured) {
    throw new Error('Shared database is not configured.')
  }
}

function session() {
  try {
    return JSON.parse(sessionStorage.getItem(sessionKey) || 'null')
  } catch {
    return null
  }
}

function saveSession(value) {
  if (!value.expires_at && value.expires_in) {
    value.expires_at = Math.floor(Date.now() / 1000) + value.expires_in
  }
  sessionStorage.setItem(sessionKey, JSON.stringify(value))
}

async function responseJson(response) {
  const text = await response.text()
  if (!response.ok) {
    throw new Error(text || `Supabase request failed (${response.status}).`)
  }
  return text ? JSON.parse(text) : null
}

async function refreshSession(current) {
  if (!current?.refresh_token) return current
  const response = await fetch(`${baseUrl}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST',
    headers: { apikey: anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: current.refresh_token }),
  })
  const next = await responseJson(response)
  saveSession(next)
  return next
}

async function adminToken() {
  let current = session()
  if (!current?.access_token) throw new Error('Sign in as an authorized administrator.')
  if (current.expires_at && current.expires_at < Date.now() / 1000 + 60) {
    current = await refreshSession(current)
  }
  return current.access_token
}

async function request(path, { method = 'GET', body, headers = {}, admin = false } = {}) {
  requireConfig()
  const token = admin ? await adminToken() : anonKey
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${token}`,
      ...(body instanceof Blob ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body instanceof Blob ? body : body === undefined ? undefined : JSON.stringify(body),
  })
  return responseJson(response)
}

export function hasAdminSession() {
  return Boolean(session()?.access_token)
}

export async function signInAdmin(email, password) {
  requireConfig()
  const result = await request('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email, password },
  })
  saveSession(result)
}

export function signOutAdmin() {
  sessionStorage.removeItem(sessionKey)
}

export async function fetchSharedState() {
  const rows = await request('/rest/v1/app_state?id=eq.main&select=data,updated_at')
  return rows[0] || null
}

export async function saveSharedState(data) {
  await request('/rest/v1/app_state?on_conflict=id', {
    method: 'POST',
    admin: true,
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: { id: 'main', data, updated_at: new Date().toISOString() },
  })
}

export async function uploadSharedImage(file, folder) {
  const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'image'
  const path = `${folder}/${crypto.randomUUID()}.${extension}`
  await request(`/storage/v1/object/site-assets/${path}`, {
    method: 'POST',
    admin: true,
    headers: { 'Content-Type': file.type, 'x-upsert': 'true' },
    body: file,
  })
  return `${baseUrl}/storage/v1/object/public/site-assets/${path}`
}
