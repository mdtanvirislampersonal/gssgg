'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, SlidersHorizontal, Droplets } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import BloodRequestCard, { type BloodRequest } from '@/components/BloodRequestCard'
import { useAppStore, type BloodGroup } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'

const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const districts = [
  'Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Sylhet', 'Rangpur', 'Barisal', 'Mymensingh',
  'Comilla', 'Gazipur', 'Narayanganj', 'Tangail', 'Jessore', "Cox's Bazar", 'Bogra',
]

export default function BloodRequests() {
  const { currentUser, setAuthModal } = useAppStore()
  const { toast } = useToast()
  const [requests, setRequests] = useState<BloodRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filterGroup, setFilterGroup] = useState<string>('all')
  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [form, setForm] = useState({
    patientName: '',
    bloodGroup: '',
    hospital: '',
    address: '',
    district: '',
    contactNumber: '',
    urgency: 'normal',
    description: '',
  })

  const fetchRequests = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterGroup && filterGroup !== 'all') params.append('bloodGroup', filterGroup)
      const res = await fetch(`/api/blood-requests?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setRequests(data.bloodRequests || [])
      } else {
        setRequests([])
      }
    } catch {
      setRequests([])
    } finally {
      setLoading(false)
    }
  }, [filterGroup])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  const handleCreateRequest = async () => {
    if (!currentUser) {
      setAuthModal('login')
      return
    }

    if (!form.patientName || !form.bloodGroup || !form.hospital || !form.district || !form.contactNumber) {
      toast({ title: 'Missing fields', description: 'Please fill in all required fields', variant: 'destructive' })
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/blood-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        toast({ title: 'Request created', description: 'Your blood request has been posted' })
        setShowForm(false)
        setForm({
          patientName: '', bloodGroup: '', hospital: '', address: '',
          district: '', contactNumber: '', urgency: 'normal', description: '',
        })
        fetchRequests()
      } else {
        const data = await res.json()
        toast({ title: 'Error', description: data.error || 'Failed to create request', variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'Something went wrong', variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateForm = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Blood Requests</h1>
          <p className="text-gray-500 mt-2">Find blood requests or create one for someone in need</p>
        </div>
        <Button
          className="bg-red-600 hover:bg-red-700 text-white"
          onClick={() => {
            if (!currentUser) {
              setAuthModal('login')
            } else {
              setShowForm(true)
            }
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Request
        </Button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-red-100 p-4 sm:p-6 mb-8 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-sm font-medium text-gray-700">
          <SlidersHorizontal className="h-4 w-4 text-red-600" />
          Filter by Blood Group
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={filterGroup === 'all' ? 'default' : 'outline'}
            size="sm"
            className={filterGroup === 'all' ? 'bg-red-600 hover:bg-red-700 text-white' : 'border-red-200 text-red-600'}
            onClick={() => setFilterGroup('all')}
          >
            All
          </Button>
          {bloodGroups.map((group) => (
            <Button
              key={group}
              variant={filterGroup === group ? 'default' : 'outline'}
              size="sm"
              className={filterGroup === group ? 'bg-red-600 hover:bg-red-700 text-white' : 'border-red-200 text-red-600'}
              onClick={() => setFilterGroup(group)}
            >
              <Droplets className="mr-1 h-3 w-3" />
              {group}
            </Button>
          ))}
        </div>
      </div>

      {/* Request List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border p-6 space-y-4">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-5 w-16" />
              </div>
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <Droplets className="h-8 w-8 text-red-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No blood requests found</h3>
          <p className="text-gray-500 mb-4">Be the first to create a blood request</p>
          <Button
            className="bg-red-600 hover:bg-red-700 text-white"
            onClick={() => {
              if (!currentUser) setAuthModal('login')
              else setShowForm(true)
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Request
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {requests.map((request) => (
            <BloodRequestCard key={request.id} request={request} />
          ))}
        </div>
      )}

      {/* Create Request Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-red-600" />
              <span className="text-red-600">Create Blood Request</span>
            </DialogTitle>
            <DialogDescription>
              Post a blood request to find donors quickly
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="patientName">Patient Name *</Label>
              <Input
                id="patientName"
                placeholder="Patient's full name"
                value={form.patientName}
                onChange={(e) => updateForm('patientName', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Blood Group *</Label>
                <Select
                  value={form.bloodGroup}
                  onValueChange={(v) => updateForm('bloodGroup', v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodGroups.map((group) => (
                      <SelectItem key={group} value={group}>{group}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Urgency</Label>
                <Select
                  value={form.urgency}
                  onValueChange={(v) => updateForm('urgency', v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hospital">Hospital *</Label>
              <Input
                id="hospital"
                placeholder="Hospital name"
                value={form.hospital}
                onChange={(e) => updateForm('hospital', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  placeholder="Address"
                  value={form.address}
                  onChange={(e) => updateForm('address', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>District *</Label>
                <Select
                  value={form.district}
                  onValueChange={(v) => updateForm('district', v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactNumber">Contact Number *</Label>
              <Input
                id="contactNumber"
                placeholder="01XXXXXXXXX"
                value={form.contactNumber}
                onChange={(e) => updateForm('contactNumber', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Additional details about the blood requirement..."
                value={form.description}
                onChange={(e) => updateForm('description', e.target.value)}
                rows={3}
              />
            </div>

            <Button
              className="w-full bg-red-600 hover:bg-red-700 text-white"
              onClick={handleCreateRequest}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create Blood Request'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
