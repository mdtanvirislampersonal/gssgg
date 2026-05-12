import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/utils/supabase/admin'
import { getAuthUser } from '@/lib/auth'
import { bloodRequestToCamel } from '@/lib/transform'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const { id } = await params

    // Find the blood request
    const { data: bloodRequest, error: fetchError } = await supabaseAdmin
      .from('blood_requests')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError || !bloodRequest) {
      return NextResponse.json(
        { error: 'Blood request not found' },
        { status: 404 }
      )
    }

    // Only the requester can update
    if (bloodRequest.requested_by_id !== user.id) {
      return NextResponse.json(
        { error: 'You can only update your own blood requests' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { status } = body

    if (!status || !['fulfilled', 'cancelled', 'active'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be one of: active, fulfilled, cancelled' },
        { status: 400 }
      )
    }

    const { data: updatedRequest, error: updateError } = await supabaseAdmin
      .from('blood_requests')
      .update({ status })
      .eq('id', id)
      .select('*, users!blood_requests_requested_by_id_fkey(id, name, email, phone)')
      .single()

    if (updateError) {
      console.error('Supabase update error:', updateError)
      return NextResponse.json(
        { error: 'Failed to update blood request' },
        { status: 500 }
      )
    }

    const row = { ...updatedRequest } as Record<string, unknown>
    const users = row.users as Record<string, unknown> | null
    if (users) {
      row.requested_by = users
    }

    return NextResponse.json(
      { bloodRequest: bloodRequestToCamel(row), message: 'Blood request updated successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Update blood request error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
