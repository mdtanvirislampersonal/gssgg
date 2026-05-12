import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { supabaseAdmin } from '@/utils/supabase/admin'
import { getAuthUser } from '@/lib/auth'
import { bloodRequestToCamel, bloodRequestToSnake } from '@/lib/transform'

// Sanitize string input (prevent XSS)
function sanitize(str: unknown): string {
  if (!str || typeof str !== 'string') return ''
  return str.trim().replace(/[<>'"&]/g, (char) => {
    const map: Record<string, string> = { '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;', '&': '&amp;' }
    return map[char]
  })
}

// Validate blood request input
function validateBloodRequest(data: Record<string, unknown>): string | null {
  const { patientName, bloodGroup, hospital, district, contactNumber, urgency } = data

  if (!patientName || typeof patientName !== 'string' || patientName.trim().length < 2 || patientName.trim().length > 200) {
    return 'Patient name must be 2-200 characters'
  }

  const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
  if (!bloodGroup || !validBloodGroups.includes(bloodGroup as string)) {
    return 'Valid blood group is required'
  }

  if (!hospital || typeof hospital !== 'string' || hospital.trim().length < 2 || hospital.trim().length > 200) {
    return 'Hospital name must be 2-200 characters'
  }

  if (!district || typeof district !== 'string' || district.trim().length > 100) {
    return 'Valid district is required'
  }

  if (!contactNumber || typeof contactNumber !== 'string' || !/^[\d+\-\s()]{7,15}$/.test(contactNumber)) {
    return 'Valid contact number is required'
  }

  const validUrgencies = ['urgent', 'normal', 'low']
  if (urgency && !validUrgencies.includes(urgency as string)) {
    return 'Invalid urgency level'
  }

  if (data.description && (typeof data.description !== 'string' || data.description.length > 1000)) {
    return 'Description must be under 1000 characters'
  }

  return null // valid
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const bloodGroup = searchParams.get('bloodGroup')
    const district = searchParams.get('district')

    let query = supabaseAdmin
      .from('blood_requests')
      .select('*, users!blood_requests_requested_by_id_fkey(id, name, email, phone)')
      .eq('status', 'active')

    // Validate filter inputs
    const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
    if (bloodGroup && validBloodGroups.includes(bloodGroup)) {
      query = query.eq('blood_group', bloodGroup)
    }

    if (district && typeof district === 'string' && district.length < 50) {
      query = query.eq('district', district)
    }

    const { data: bloodRequests, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase query error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch blood requests' },
        { status: 500 }
      )
    }

    const camelRequests = (bloodRequests || []).map((req) => {
      const row = { ...req } as Record<string, unknown>
      const users = row.users as Record<string, unknown> | null
      if (users) {
        // Only expose safe user info (no email)
        row.requested_by = {
          id: users.id,
          name: users.name,
        }
      }
      return bloodRequestToCamel(row)
    })

    return NextResponse.json({ bloodRequests: camelRequests }, { status: 200 })
  } catch (error) {
    console.error('Get blood requests error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()

    // Input validation
    const validationError = validateBloodRequest(body)
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
    }

    const { patientName, bloodGroup, hospital, address, district, contactNumber, urgency, description } = body

    const requestData = bloodRequestToSnake({
      id: uuidv4(),
      patientName: sanitize(patientName),
      bloodGroup,
      hospital: sanitize(hospital),
      address: sanitize(address) || '',
      district: sanitize(district),
      contactNumber: contactNumber.trim(),
      urgency: urgency || 'normal',
      description: sanitize(description) || null,
      requestedById: user.id,
    })

    // Insert the blood request
    const { data: bloodRequest, error } = await supabaseAdmin
      .from('blood_requests')
      .insert(requestData)
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      return NextResponse.json(
        { error: 'Failed to create blood request' },
        { status: 500 }
      )
    }

    // Fetch with the user join for the response
    const { data: bloodRequestWithUser, error: fetchError } = await supabaseAdmin
      .from('blood_requests')
      .select('*, users!blood_requests_requested_by_id_fkey(id, name)')
      .eq('id', bloodRequest.id)
      .single()

    if (fetchError || !bloodRequestWithUser) {
      const row = { ...bloodRequest } as Record<string, unknown>
      return NextResponse.json(
        { bloodRequest: bloodRequestToCamel(row), message: 'Blood request created successfully' },
        { status: 201 }
      )
    }

    const row = { ...bloodRequestWithUser } as Record<string, unknown>
    const users = row.users as Record<string, unknown> | null
    if (users) {
      row.requested_by = { id: users.id, name: users.name }
    }

    return NextResponse.json(
      { bloodRequest: bloodRequestToCamel(row), message: 'Blood request created successfully' },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create blood request error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
