'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Droplets, Users, Heart, Plus, CheckCircle, AlertCircle, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import BloodRequestCard, { type BloodRequest } from '@/components/BloodRequestCard'
import { useAppStore } from '@/lib/store'

export default function Dashboard() {
  const { currentUser, setCurrentView, setAuthModal } = useAppStore()
  const [recentRequests, setRecentRequests] = useState<BloodRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ totalDonors: 0, activeRequests: 0 })

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    try {
      const [donorsRes, requestsRes] = await Promise.all([
        fetch('/api/donors'),
        fetch('/api/blood-requests'),
      ])

      if (donorsRes.ok) {
        const donorsData = await donorsRes.json()
        setStats((prev) => ({ ...prev, totalDonors: donorsData.donors?.length || 0 }))
      }

      if (requestsRes.ok) {
        const requestsData = await requestsRes.json()
        const reqs = requestsData.bloodRequests || []
        setRecentRequests(reqs.slice(0, 4))
        setStats((prev) => ({
          ...prev,
          activeRequests: reqs.filter((r: BloodRequest) => r.status === 'active').length,
        }))
      }
    } catch {
      // Silently handle errors
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  if (!currentUser) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Please log in</h2>
        <p className="text-gray-500 mb-4">You need to be logged in to access the dashboard</p>
        <Button
          onClick={() => setAuthModal('login')}
          className="bg-red-600 hover:bg-red-700 text-white"
        >
          Login
        </Button>
      </div>
    )
  }

  const statCards = [
    {
      title: 'Total Donors',
      value: stats.totalDonors,
      icon: Users,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Active Requests',
      value: stats.activeRequests,
      icon: Heart,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
    },
    {
      title: 'Your Blood Group',
      value: currentUser.bloodGroup || 'Not set',
      icon: Droplets,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Welcome, {currentUser.name}! 👋
        </h1>
        <p className="text-gray-500 mt-1">
          {currentUser.isDonor
            ? 'Thank you for being a blood donor. Your generosity saves lives.'
            : 'Consider registering as a blood donor to help save lives.'}
        </p>
        {currentUser.isDonor && (
          <Badge className="mt-3 bg-red-100 text-red-700 border-red-200 hover:bg-red-100">
            <CheckCircle className="mr-1 h-3 w-3" />
            Registered Donor
          </Badge>
        )}
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="border-red-100">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">{stat.title}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="cursor-pointer hover:shadow-md transition-shadow border-red-100" onClick={() => {
            if (!currentUser.isDonor) setCurrentView('profile')
            else setCurrentView('profile')
          }}>
            <CardContent className="p-4 sm:p-6 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                <Droplets className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {currentUser.isDonor ? 'Update Donor Profile' : 'Register as Donor'}
                </p>
                <p className="text-sm text-gray-500">
                  {currentUser.isDonor
                    ? 'Manage your donor availability and info'
                    : 'Join the community and help save lives'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow border-red-100" onClick={() => setCurrentView('requests')}>
            <CardContent className="p-4 sm:p-6 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-pink-50 flex items-center justify-center">
                <Plus className="h-5 w-5 text-pink-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Create Blood Request</p>
                <p className="text-sm text-gray-500">Post a request for blood donors</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Donor Status */}
      {currentUser.isDonor && (
        <div className="mb-8">
          <Card className="border-green-100 bg-gradient-to-r from-green-50 to-white">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-green-800">Donor Status</h3>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Blood Group:</span>
                  <span className="ml-2 font-medium text-gray-900">{currentUser.bloodGroup || 'Not set'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Available:</span>
                  <span className={`ml-2 font-medium ${currentUser.isAvailable !== false ? 'text-green-600' : 'text-gray-400'}`}>
                    {currentUser.isAvailable !== false ? 'Yes' : 'No'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">District:</span>
                  <span className="ml-2 font-medium text-gray-900">{currentUser.district || 'Not set'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Last Donation:</span>
                  <span className="ml-2 font-medium text-gray-900">
                    {currentUser.lastDonationDate
                      ? new Date(currentUser.lastDonationDate).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Blood Requests */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Blood Requests</h2>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => setCurrentView('requests')}
          >
            View All
          </Button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border p-6 space-y-3">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : recentRequests.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-8 text-center">
              <Clock className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No recent blood requests</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recentRequests.map((request) => (
              <BloodRequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
