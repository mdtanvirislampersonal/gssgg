import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from '@/utils/supabase/admin'
import { createSession, excludePassword, getCookieOptions, SESSION_COOKIE_NAME } from '@/lib/auth'

// Simple in-memory rate limiter for login
const loginAttempts = new Map<string, { count: number; lastAttempt: number; lockedUntil: number }>()
const RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutes
const RATE_LIMIT_MAX = 10 // max 10 failed attempts per email per 15 minutes
const LOCKOUT_DURATION = 15 * 60 * 1000 // 15 minute lockout

function checkLoginRate(email: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now()
  const record = loginAttempts.get(email)

  // Check if locked out
  if (record?.lockedUntil && now < record.lockedUntil) {
    return { allowed: false, retryAfter: Math.ceil((record.lockedUntil - now) / 1000) }
  }

  // Reset if window passed
  if (!record || now - record.lastAttempt > RATE_LIMIT_WINDOW) {
    loginAttempts.set(email, { count: 0, lastAttempt: now, lockedUntil: 0 })
  }

  return { allowed: true }
}

function recordFailedAttempt(email: string) {
  const now = Date.now()
  const record = loginAttempts.get(email) || { count: 0, lastAttempt: now, lockedUntil: 0 }
  record.count++
  record.lastAttempt = now

  if (record.count >= RATE_LIMIT_MAX) {
    record.lockedUntil = now + LOCKOUT_DURATION
  }

  loginAttempts.set(email, record)
}

function recordSuccessfulAttempt(email: string) {
  loginAttempts.delete(email)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Validate email format
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Validate password format
    if (typeof password !== 'string' || password.length > 128) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    const normalizedEmail = email.trim().toLowerCase()

    // Check rate limit
    const rateCheck = checkLoginRate(normalizedEmail)
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many failed attempts. Try again in ${Math.ceil(rateCheck.retryAfter! / 60)} minutes.` },
        { status: 429 }
      )
    }

    // Find user by email
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', normalizedEmail)
      .single()

    if (error || !user) {
      recordFailedAttempt(normalizedEmail)
      // Use same error message to prevent email enumeration
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      recordFailedAttempt(normalizedEmail)
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Clear rate limit on success
    recordSuccessfulAttempt(normalizedEmail)

    // Create session
    const token = await createSession(user.id)

    // Build response
    const response = NextResponse.json(
      { user: excludePassword(user), message: 'Login successful' },
      { status: 200 }
    )

    // Set session cookie
    const cookieOptions = getCookieOptions()
    response.cookies.set(SESSION_COOKIE_NAME, token, cookieOptions)

    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
