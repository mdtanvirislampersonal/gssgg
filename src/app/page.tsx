'use client'

import { useEffect, useRef } from 'react'
import { useAppStore, type BloodGroup } from '@/lib/store'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import AuthModal from '@/components/AuthModal'
import HeroSection from '@/components/HeroSection'
import BloodGroupCard from '@/components/BloodGroupCard'
import FindDonors from '@/components/FindDonors'
import BloodRequests from '@/components/BloodRequests'
import Dashboard from '@/components/Dashboard'
import Profile from '@/components/Profile'
import { Droplets } from 'lucide-react'

const bloodGroupStats: { group: BloodGroup; count: number }[] = [
  { group: 'A+', count: 320 },
  { group: 'A-', count: 85 },
  { group: 'B+', count: 410 },
  { group: 'B-', count: 72 },
  { group: 'O+', count: 540 },
  { group: 'O-', count: 95 },
  { group: 'AB+', count: 120 },
  { group: 'AB-', count: 45 },
]

export default function Home() {
  const { currentView, setCurrentView, checkAuth, isLoadingAuth } = useAppStore()
  const hasCheckedAuth = useRef(false)

  useEffect(() => {
    if (!hasCheckedAuth.current) {
      hasCheckedAuth.current = true
      checkAuth()
    }
  }, [checkAuth])

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <Droplets className="h-12 w-12 text-red-600 animate-pulse" />
          </div>
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return (
          <>
            <HeroSection />
            {/* Blood Group Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
              <div className="text-center mb-8 sm:mb-12">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                  Available Blood Groups
                </h2>
                <p className="text-gray-500 max-w-2xl mx-auto">
                  Browse donors by blood group. Click on any group to find matching donors.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                {bloodGroupStats.map((item) => (
                  <BloodGroupCard
                    key={item.group}
                    bloodGroup={item.group}
                    donorCount={item.count}
                    onClick={() => setCurrentView('donors')}
                  />
                ))}
              </div>
            </section>

            {/* How It Works */}
            <section className="bg-red-50/50 py-12 sm:py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-8 sm:mb-12">
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                    How It Works
                  </h2>
                  <p className="text-gray-500">Three simple steps to save a life</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
                  <div className="text-center">
                    <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                      <span className="text-red-600 text-xl font-bold">1</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Register</h3>
                    <p className="text-sm text-gray-500">
                      Create an account and register as a blood donor with your blood group and location.
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                      <span className="text-red-600 text-xl font-bold">2</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Search</h3>
                    <p className="text-sm text-gray-500">
                      Search for blood donors by blood group and district, or post a blood request.
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                      <span className="text-red-600 text-xl font-bold">3</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Connect</h3>
                    <p className="text-sm text-gray-500">
                      Contact donors directly and arrange blood donation to save lives.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )
      case 'dashboard':
        return <Dashboard />
      case 'donors':
        return <FindDonors />
      case 'requests':
        return <BloodRequests />
      case 'profile':
        return <Profile />
      default:
        return <HeroSection />
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        {renderView()}
      </main>
      <Footer />
      <AuthModal />
    </div>
  )
}
