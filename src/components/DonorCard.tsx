'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Phone, MapPin, Droplets, CheckCircle } from 'lucide-react'
import type { User } from '@/lib/store'

interface DonorCardProps {
  donor: User
}

export default function DonorCard({ donor }: DonorCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow border-red-100">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-start gap-4">
          {/* Avatar with blood group */}
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
              <span className="text-red-600 text-lg font-bold">
                {donor.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <Badge className="absolute -bottom-1 -right-1 bg-red-600 text-white text-[10px] px-1.5 py-0 h-5 min-w-[28px] flex items-center justify-center">
              {donor.bloodGroup}
            </Badge>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900 truncate">{donor.name}</h3>
              {donor.isAvailable !== false && (
                <span className="inline-flex items-center gap-1 text-xs text-green-600">
                  <CheckCircle className="h-3 w-3" />
                  Available
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-3 text-sm text-gray-500">
              {donor.district && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {donor.district}
                </span>
              )}
              {donor.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {donor.phone}
                </span>
              )}
              {donor.bloodGroup && (
                <span className="flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5 text-red-500" />
                  {donor.bloodGroup}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
          >
            <Phone className="mr-2 h-4 w-4" />
            Contact
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
