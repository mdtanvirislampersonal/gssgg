'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Phone, MapPin, Droplets, Clock, Building2 } from 'lucide-react'
import type { BloodGroup } from '@/lib/store'

export interface BloodRequest {
  id: string
  patientName: string
  bloodGroup: BloodGroup
  hospital: string
  address?: string
  district: string
  contactNumber: string
  urgency: 'urgent' | 'normal' | 'low'
  description?: string
  status: 'active' | 'fulfilled' | 'cancelled'
  createdAt: string
  requestedById: string
  requestedBy?: {
    id: string
    name: string
    email: string
    phone: string | null
  }
}

interface BloodRequestCardProps {
  request: BloodRequest
}

const urgencyConfig = {
  urgent: { label: 'Urgent', className: 'bg-red-100 text-red-700 border-red-200' },
  normal: { label: 'Normal', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  low: { label: 'Low', className: 'bg-green-100 text-green-700 border-green-200' },
}

const statusConfig = {
  active: { label: 'Active', className: 'bg-green-100 text-green-700' },
  fulfilled: { label: 'Fulfilled', className: 'bg-blue-100 text-blue-700' },
  cancelled: { label: 'Cancelled', className: 'bg-gray-100 text-gray-700' },
}

export default function BloodRequestCard({ request }: BloodRequestCardProps) {
  const urgency = urgencyConfig[request.urgency]
  const status = statusConfig[request.status]

  return (
    <Card className={`hover:shadow-md transition-shadow ${request.urgency === 'urgent' ? 'border-red-300' : 'border-red-100'}`}>
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-semibold text-gray-900">{request.patientName}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge className="bg-red-600 text-white hover:bg-red-700">
                <Droplets className="mr-1 h-3 w-3" />
                {request.bloodGroup}
              </Badge>
              <Badge variant="outline" className={urgency.className}>
                {urgency.label}
              </Badge>
            </div>
          </div>
          <Badge className={status.className}>{status.label}</Badge>
        </div>

        <div className="space-y-2 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0" />
            <span className="truncate">{request.hospital}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" />
            <span>{request.district}{request.address ? `, ${request.address}` : ''}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0" />
            <span>{request.contactNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" />
            <span>{new Date(request.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {request.description && (
          <p className="mt-3 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
            {request.description}
          </p>
        )}

        {request.status === 'active' && (
          <div className="mt-4">
            <Button
              size="sm"
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              <Phone className="mr-2 h-4 w-4" />
              Contact Now
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
