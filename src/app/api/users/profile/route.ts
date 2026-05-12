import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/utils/supabase/admin'
import { getAuthUser, excludePassword } from '@/lib/auth'
import { userToSnake } from '@/lib/transform'

// Sanitize string input (prevent XSS)
function sanitize(str: unknown): string | null {
  if (!str || typeof str !== 'string') return null
  return str.trim().replace(/[<>'"&]/g, (char) => {
    const map: Record<string, string> = { '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;', '&': '&amp;' }
    return map[char]
  })
}

export async function PUT(request: Request) {
  try {
    const user = await getAuthUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, phone, bloodGroup, age, gender, address, district, isDonor, isAvailable } = body

    const updateData: Record<string, unknown> = {}

    // Validate and sanitize each field
    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
        return NextResponse.json({ error: 'Name must be 2-100 characters' }, { status: 400 })
      }
      updateData.name = sanitize(name)
    }

    if (phone !== undefined) {
      if (phone && (typeof phone !== 'string' || !/^[\d+\-\s()]{7,15}$/.test(phone))) {
        return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 })
      }
      updateData.phone = phone ? phone.trim() : null
    }

    if (bloodGroup !== undefined) {
      const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
      if (bloodGroup && !validBloodGroups.includes(bloodGroup)) {
        return NextResponse.json({ error: 'Invalid blood group' }, { status: 400 })
      }
      updateData.bloodGroup = bloodGroup || null
    }

    if (age !== undefined) {
      const parsedAge = age ? parseInt(age) : null
      if (parsedAge !== null && (parsedAge < 1 || parsedAge > 150)) {
        return NextResponse.json({ error: 'Invalid age' }, { status: 400 })
      }
      updateData.age = parsedAge
    }

    if (gender !== undefined) {
      const validGenders = ['male', 'female', 'other']
      if (gender && !validGenders.includes(gender)) {
        return NextResponse.json({ error: 'Invalid gender' }, { status: 400 })
      }
      updateData.gender = gender || null
    }

    if (address !== undefined) {
      updateData.address = sanitize(address) || null
    }

    if (district !== undefined) {
      updateData.district = sanitize(district) || null
    }

    if (isDonor !== undefined) {
      updateData.isDonor = Boolean(isDonor)
    }

    if (isAvailable !== undefined) {
      updateData.isAvailable = Boolean(isAvailable)
    }

    const snakeData = userToSnake(updateData)

    const { data: updatedUser, error } = await supabaseAdmin
      .from('users')
      .update({ ...snakeData, updated_at: new Date().toISOString() })
      .eq('id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Supabase update error:', error)
      return NextResponse.json(
        { error: 'Failed to update profile' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { user: excludePassword(updatedUser), message: 'Profile updated successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Profile update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
