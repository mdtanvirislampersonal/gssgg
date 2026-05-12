'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import DonorCard from '@/components/DonorCard'
import type { User, BloodGroup } from '@/lib/store'

const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const districts = [
  'All Districts', 'Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Sylhet', 'Rangpur', 'Barisal', 'Mymensingh',
  'Comilla', 'Gazipur', 'Narayanganj', 'Tangail', 'Jessore', "Cox's Bazar", 'Bogra',
]

export default function FindDonors() {
  const [donors, setDonors] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [bloodGroup, setBloodGroup] = useState<string>('all')
  const [district, setDistrict] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')

  const fetchDonors = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (bloodGroup && bloodGroup !== 'all') params.append('bloodGroup', bloodGroup)
      if (district && district !== 'All Districts') params.append('district', district)
      if (searchTerm) params.append('search', searchTerm)

      const res = await fetch(`/api/donors?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setDonors(data.donors || [])
      } else {
        setDonors([])
      }
    } catch {
      setDonors([])
    } finally {
      setLoading(false)
    }
  }, [bloodGroup, district, searchTerm])

  useEffect(() => {
    fetchDonors()
  }, [fetchDonors])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Find Blood Donors</h1>
        <p className="text-gray-500 mt-2">Search for available blood donors in your area</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-red-100 p-4 sm:p-6 mb-8 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-sm font-medium text-gray-700">
          <SlidersHorizontal className="h-4 w-4 text-red-600" />
          Filters
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-600 mb-1.5 block">Blood Group</label>
            <Select value={bloodGroup} onValueChange={setBloodGroup}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Groups" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Groups</SelectItem>
                {bloodGroups.map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 mb-1.5 block">District</label>
            <Select value={district || 'All Districts'} onValueChange={setDistrict}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Districts" />
              </SelectTrigger>
              <SelectContent>
                {districts.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 mb-1.5 block">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border p-6 space-y-4">
              <div className="flex items-center gap-4">
                <Skeleton className="h-14 w-14 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      ) : donors.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <Search className="h-8 w-8 text-red-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No donors found</h3>
          <p className="text-gray-500 mb-4">Try adjusting your filters to find more donors</p>
          <Button
            variant="outline"
            onClick={() => {
              setBloodGroup('all')
              setDistrict('')
              setSearchTerm('')
            }}
            className="border-red-200 text-red-600 hover:bg-red-50"
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              Showing <span className="font-medium text-gray-900">{donors.length}</span> donors
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {donors.map((donor) => (
              <DonorCard key={donor.id} donor={donor} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
