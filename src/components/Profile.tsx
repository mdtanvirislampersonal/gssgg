'use client'

import { useState } from 'react'
import { Loader2, Droplets, CheckCircle, Save } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAppStore, type BloodGroup } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'

const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const districts = [
  'Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Sylhet', 'Rangpur', 'Barisal', 'Mymensingh',
  'Comilla', 'Gazipur', 'Narayanganj', 'Tangail', 'Jessore', "Cox's Bazar", 'Bogra',
]

export default function Profile() {
  const { currentUser, setCurrentUser } = useAppStore()
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    bloodGroup: currentUser?.bloodGroup || '',
    age: currentUser?.age?.toString() || '',
    gender: currentUser?.gender || '',
    address: currentUser?.address || '',
    district: currentUser?.district || '',
    isDonor: currentUser?.isDonor || false,
    isAvailable: currentUser?.isAvailable !== false,
  })

  if (!currentUser) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <Droplets className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Please log in</h2>
        <p className="text-gray-500">You need to be logged in to view your profile</p>
      </div>
    )
  }

  const updateForm = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          age: form.age ? parseInt(form.age) : undefined,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setCurrentUser(data.user)
        toast({ title: 'Profile updated', description: 'Your profile has been saved successfully' })
      } else {
        const data = await res.json()
        toast({ title: 'Error', description: data.error || 'Failed to update profile', variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'Something went wrong', variant: 'destructive' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <span className="text-red-600 text-2xl font-bold">
              {currentUser.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{currentUser.name}</h1>
            <p className="text-gray-500">{currentUser.email}</p>
            {currentUser.isDonor && (
              <Badge className="mt-1 bg-red-100 text-red-700 border-red-200">
                <CheckCircle className="mr-1 h-3 w-3" />
                Blood Donor
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <Card className="border-red-100">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Edit Profile</h2>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                value={form.name}
                onChange={(e) => updateForm('name', e.target.value)}
                placeholder="Your full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-phone">Phone Number</Label>
              <Input
                id="profile-phone"
                value={form.phone}
                onChange={(e) => updateForm('phone', e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Select
                  value={form.bloodGroup}
                  onValueChange={(v) => updateForm('bloodGroup', v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodGroups.map((group) => (
                      <SelectItem key={group} value={group}>{group}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Gender</Label>
                <Select
                  value={form.gender}
                  onValueChange={(v) => updateForm('gender', v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="profile-age">Age</Label>
                <Input
                  id="profile-age"
                  type="number"
                  value={form.age}
                  onChange={(e) => updateForm('age', e.target.value)}
                  placeholder="Your age"
                />
              </div>

              <div className="space-y-2">
                <Label>District</Label>
                <Select
                  value={form.district}
                  onValueChange={(v) => updateForm('district', v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select district" />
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
              <Label htmlFor="profile-address">Address</Label>
              <Input
                id="profile-address"
                value={form.address}
                onChange={(e) => updateForm('address', e.target.value)}
                placeholder="Your address"
              />
            </div>

            <div className="border-t pt-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Register as Blood Donor</Label>
                  <p className="text-sm text-gray-500">Allow others to find you as a blood donor</p>
                </div>
                <Switch
                  checked={form.isDonor}
                  onCheckedChange={(checked) => updateForm('isDonor', checked)}
                />
              </div>

              {form.isDonor && (
                <div className="flex items-center justify-between pl-4 border-l-2 border-red-200">
                  <div>
                    <Label className="text-sm">Available to Donate</Label>
                    <p className="text-xs text-gray-500">Mark yourself as available for donations</p>
                  </div>
                  <Switch
                    checked={form.isAvailable}
                    onCheckedChange={(checked) => updateForm('isAvailable', checked)}
                  />
                </div>
              )}
            </div>

            {currentUser.lastDonationDate && (
              <div className="bg-red-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Last Donation:</span>{' '}
                  {new Date(currentUser.lastDonationDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            )}

            <Button
              className="w-full bg-red-600 hover:bg-red-700 text-white"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Profile
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
