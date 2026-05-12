import { supabaseAdmin } from '@/utils/supabase/admin'
import { cookies } from 'next/headers'
import { v4 as uuidv4 } from 'uuid'
import { userToCamel } from '@/lib/transform'

export const SESSION_COOKIE_NAME = 'blood-donor-session'
export const SESSION_MAX_AGE = 7 * 24 * 60 * 60 // 7 days in seconds

export interface AuthUser {
  id: string
  name: string
  email: string
  phone: string | null
  bloodGroup: string | null
  age: number | null
  gender: string | null
  address: string | null
  district: string | null
  isDonor: boolean
  isAvailable: boolean
  lastDonationDate: string | null
  createdAt: string
}

function excludePassword(user: Record<string, unknown>): AuthUser {
  const { password: _, ...userWithoutPassword } = user
  return userToCamel(userWithoutPassword) as AuthUser
}

export async function createSession(userId: string): Promise<string> {
  const token = uuidv4()
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000).toISOString()

  await supabaseAdmin.from('sessions').insert({
    id: uuidv4(),
    token,
    user_id: userId,
    expires_at: expiresAt,
  })

  return token
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (!token) return null

  // Find session
  const { data: session, error: sessionError } = await supabaseAdmin
    .from('sessions')
    .select('*, users(*)')
    .eq('token', token)
    .single()

  if (sessionError || !session) return null

  // Check if session has expired
  if (new Date(session.expires_at) < new Date()) {
    await supabaseAdmin.from('sessions').delete().eq('token', token)
    return null
  }

  const user = session.users as Record<string, unknown>
  if (!user) return null

  return excludePassword(user)
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (token) {
    await supabaseAdmin.from('sessions').delete().eq('token', token)
  }
}

export function getCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_MAX_AGE,
  }
}

export { excludePassword }
