'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Droplets } from 'lucide-react'
import type { BloodGroup } from '@/lib/store'

interface BloodGroupCardProps {
  bloodGroup: BloodGroup
  donorCount: number
  onClick?: () => void
}

export default function BloodGroupCard({ bloodGroup, donorCount, onClick }: BloodGroupCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className="cursor-pointer hover:shadow-lg transition-shadow border-red-100 bg-gradient-to-br from-white to-red-50/50"
        onClick={onClick}
      >
        <CardContent className="p-4 sm:p-6 flex flex-col items-center text-center">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-red-600 flex items-center justify-center mb-3 shadow-md">
            <span className="text-white text-lg sm:text-xl font-bold">{bloodGroup}</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-600">
            <Droplets className="h-4 w-4 text-red-400" />
            <span className="text-sm font-medium">{donorCount} donors</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
