// Database snake_case → Frontend camelCase
export function userToCamel(dbUser: Record<string, unknown>) {
  return {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    phone: dbUser.phone,
    bloodGroup: dbUser.blood_group,
    age: dbUser.age,
    gender: dbUser.gender,
    address: dbUser.address,
    district: dbUser.district,
    isDonor: dbUser.is_donor,
    isAvailable: dbUser.is_available,
    lastDonationDate: dbUser.last_donation_date,
    createdAt: dbUser.created_at,
  }
}

// Frontend camelCase → Database snake_case
export function userToSnake(data: Record<string, unknown>) {
  const result: Record<string, unknown> = {}
  const map: Record<string, string> = {
    bloodGroup: 'blood_group',
    isDonor: 'is_donor',
    isAvailable: 'is_available',
    lastDonationDate: 'last_donation_date',
  }
  for (const [key, value] of Object.entries(data)) {
    const snakeKey = map[key] || key
    result[snakeKey] = value
  }
  return result
}

export function bloodRequestToCamel(dbReq: Record<string, unknown>) {
  return {
    id: dbReq.id,
    patientName: dbReq.patient_name,
    bloodGroup: dbReq.blood_group,
    hospital: dbReq.hospital,
    address: dbReq.address,
    district: dbReq.district,
    contactNumber: dbReq.contact_number,
    urgency: dbReq.urgency,
    description: dbReq.description,
    status: dbReq.status,
    requestedById: dbReq.requested_by_id,
    requestedBy: dbReq.requested_by
      ? {
          id: (dbReq.requested_by as Record<string, unknown>).id,
          name: (dbReq.requested_by as Record<string, unknown>).name,
          email: (dbReq.requested_by as Record<string, unknown>).email,
          phone: (dbReq.requested_by as Record<string, unknown>).phone,
        }
      : undefined,
    createdAt: dbReq.created_at,
  }
}

export function bloodRequestToSnake(data: Record<string, unknown>) {
  const result: Record<string, unknown> = {}
  const map: Record<string, string> = {
    patientName: 'patient_name',
    bloodGroup: 'blood_group',
    contactNumber: 'contact_number',
    requestedById: 'requested_by_id',
    lastDonationDate: 'last_donation_date',
  }
  for (const [key, value] of Object.entries(data)) {
    const snakeKey = map[key] || key
    result[snakeKey] = value
  }
  return result
}
