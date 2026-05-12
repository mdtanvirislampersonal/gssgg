import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/utils/supabase/admin'

// Mask phone number for privacy - only show first 4 and last 2 digits
function maskPhone(phone: string | null): string | null {
  if (!phone || phone.length < 6) return phone ? '****' : null
  return phone.slice(0, 4) + '****' + phone.slice(-2)
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const bloodGroup = searchParams.get('bloodGroup')
    const district = searchParams.get('district')

    // Only select safe fields - NEVER expose email or full phone
    let query = supabaseAdmin
      .from('users')
      .select('id, name, phone, blood_group, age, gender, address, district, is_donor, is_available, last_donation_date, created_at')
      .eq('is_donor', true)
      .eq('is_available', true)

    // Validate bloodGroup input
    const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
    if (bloodGroup && validBloodGroups.includes(bloodGroup)) {
      query = query.eq('blood_group', bloodGroup)
    }

    // Validate district input (prevent injection)
    if (district && typeof district === 'string' && district.length < 50) {
      query = query.eq('district', district)
    }

    const { data: donors, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase query error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch donors' },
        { status: 500 }
      )
    }

    // Map to camelCase and mask sensitive data
    const safeDonors = (donors || []).map((donor) => ({
      id: donor.id,
      name: donor.name,
      phone: maskPhone(donor.phone),
      bloodGroup: donor.blood_group,
      age: donor.age,
      gender: donor.gender,
      address: donor.address,
      district: donor.district,
      isDonor: donor.is_donor,
      isAvailable: donor.is_available,
      lastDonationDate: donor.last_donation_date,
      createdAt: donor.created_at,
    }))

    return NextResponse.json({ donors: safeDonors }, { status: 200 })
  } catch (error) {
    console.error('Get donors error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
