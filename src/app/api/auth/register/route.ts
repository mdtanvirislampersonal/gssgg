import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import { supabaseAdmin } from '@/utils/supabase/admin'
import { excludePassword } from '@/lib/auth'
import { userToSnake } from '@/lib/transform'

// Simple in-memory rate limiter
const registerAttempts = new Map<string, { count: number; lastAttempt: number }>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const RATE_LIMIT_MAX = 5 // max 5 registrations per IP per minute

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const record = registerAttempts.get(ip)

  if (!record || now - record.lastAttempt > RATE_LIMIT_WINDOW) {
    registerAttempts.set(ip, { count: 1, lastAttempt: now })
    return false
  }

  record.count++
  record.lastAttempt = now

  if (record.count > RATE_LIMIT_MAX) {
    return true
  }

  return false
}

// Input validation
function validateRegistration(data: Record<string, unknown>): string | null {
  const { name, email, password, phone, bloodGroup, age, gender } = data

  if (!name || typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    return 'Name must be 2-100 characters'
  }

  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Valid email is required'
  }

  if (!password || typeof password !== 'string' || password.length < 6 || password.length > 128) {
    return 'Password must be 6-128 characters'
  }

  if (phone && (typeof phone !== 'string' || !/^[\d+\-\s()]{7,15}$/.test(phone))) {
    return 'Invalid phone number format'
  }

  const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
  if (bloodGroup && !validBloodGroups.includes(bloodGroup as string)) {
    return 'Invalid blood group'
  }

  if (age && (typeof age !== 'string' || isNaN(parseInt(age)) || parseInt(age) < 1 || parseInt(age) > 150)) {
    return 'Invalid age'
  }

  const validGenders = ['male', 'female', 'other']
  if (gender && !validGenders.includes(gender as string)) {
    return 'Invalid gender'
  }

  return null // valid
}

// Sanitize string input (prevent XSS)
function sanitize(str: unknown): string | null {
  if (!str || typeof str !== 'string') return null
  return str.trim().replace(/[<>'"&]/g, (char) => {
    const map: Record<string, string> = { '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;', '&': '&amp;' }
    return map[char]
  })
}

export async function POST(request: Request) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()

    // Input validation
    const validationError = validateRegistration(body)
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
    }

    const { name, email, password, phone, bloodGroup, age, gender, address, district, isDonor } = body

    // Check if email already exists
    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email.trim().toLowerCase())
      .single()

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      )
    }

    // Hash password with strong salt rounds
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user with sanitized input
    const userData = userToSnake({
      id: uuidv4(),
      name: sanitize(name),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      phone: sanitize(phone) || null,
      bloodGroup: bloodGroup || null,
      age: age ? parseInt(age) : null,
      gender: gender || null,
      address: sanitize(address) || null,
      district: sanitize(district) || null,
      isDonor: isDonor ?? false,
    })

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .insert(userData)
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      return NextResponse.json(
        { error: 'Failed to create user' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { user: excludePassword(user), message: 'Registration successful' },
      { status: 201 }
    )
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
