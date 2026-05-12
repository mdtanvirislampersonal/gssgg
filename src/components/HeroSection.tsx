'use client'

import { motion } from 'framer-motion'
import { Droplets, Search, Users, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/lib/store'

const stats = [
  { label: 'Registered Donors', value: '2,500+', icon: Users },
  { label: 'Blood Groups', value: '8', icon: Droplets },
  { label: 'Lives Saved', value: '1,200+', icon: Heart },
  { label: 'Districts Covered', value: '64', icon: Search },
]

export default function HeroSection() {
  const { currentUser, setCurrentView, setAuthModal } = useAppStore()

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-red-50 via-white to-red-50">
      {/* Decorative blood drop SVGs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg
          className="absolute -top-10 -right-10 w-72 h-72 text-red-100 opacity-40"
          viewBox="0 0 200 200"
          fill="currentColor"
        >
          <path d="M100 10 C100 10, 150 80, 150 120 C150 150, 130 170, 100 170 C70 170, 50 150, 50 120 C50 80, 100 10, 100 10Z" />
        </svg>
        <svg
          className="absolute bottom-10 -left-10 w-48 h-48 text-red-100 opacity-30"
          viewBox="0 0 200 200"
          fill="currentColor"
        >
          <path d="M100 10 C100 10, 150 80, 150 120 C150 150, 130 170, 100 170 C70 170, 50 150, 50 120 C50 80, 100 10, 100 10Z" />
        </svg>
        <svg
          className="absolute top-1/3 right-1/4 w-24 h-24 text-red-200 opacity-20"
          viewBox="0 0 200 200"
          fill="currentColor"
        >
          <path d="M100 10 C100 10, 150 80, 150 120 C150 150, 130 170, 100 170 C70 170, 50 150, 50 120 C50 80, 100 10, 100 10Z" />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Content */}
          <motion.div
            className="flex-1 text-center lg:text-left"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 text-red-700 text-sm font-medium mb-6">
              <Droplets className="h-4 w-4" />
              Every Drop Counts
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 mb-6">
              রক্তদান — একটি জীবন বাঁচানোর উপায়
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Blood donation is the most selfless act of kindness. Your single donation can save up to three lives.
              Join our community and help those in need find blood donors quickly and easily.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button
                size="lg"
                className="bg-red-600 hover:bg-red-700 text-white text-base px-8 py-3 h-auto rounded-lg"
                onClick={() => {
                  if (currentUser) {
                    setCurrentView('profile')
                  } else {
                    setAuthModal('register')
                  }
                }}
              >
                <Droplets className="mr-2 h-5 w-5" />
                Register as Donor
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base px-8 py-3 h-auto rounded-lg border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => setCurrentView('donors')}
              >
                <Search className="mr-2 h-5 w-5" />
                Find Donors
              </Button>
            </div>
          </motion.div>

          {/* Right Illustration */}
          <motion.div
            className="flex-1 flex justify-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96">
              {/* Main blood drop */}
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full drop-shadow-2xl"
                fill="none"
              >
                <defs>
                  <linearGradient id="bloodGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="100%" stopColor="#dc2626" />
                  </linearGradient>
                  <radialGradient id="shineGrad" cx="40%" cy="35%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                  </radialGradient>
                </defs>
                <path
                  d="M100 15 C100 15, 160 85, 160 125 C160 160, 135 185, 100 185 C65 185, 40 160, 40 125 C40 85, 100 15, 100 15Z"
                  fill="url(#bloodGrad)"
                />
                <path
                  d="M100 15 C100 15, 160 85, 160 125 C160 160, 135 185, 100 185 C65 185, 40 160, 40 125 C40 85, 100 15, 100 15Z"
                  fill="url(#shineGrad)"
                />
                {/* Cross symbol */}
                <rect x="90" y="110" width="20" height="50" rx="4" fill="white" opacity="0.9" />
                <rect x="75" y="125" width="50" height="20" rx="4" fill="white" opacity="0.9" />
              </svg>

              {/* Floating small drops */}
              <motion.div
                className="absolute top-4 right-4"
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              >
                <svg viewBox="0 0 40 40" className="w-10 h-10">
                  <path d="M20 5 C20 5, 32 20, 32 26 C32 32, 27 37, 20 37 C13 37, 8 32, 8 26 C8 20, 20 5, 20 5Z" fill="#fca5a5" />
                </svg>
              </motion.div>

              <motion.div
                className="absolute bottom-8 left-2"
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut', delay: 0.5 }}
              >
                <svg viewBox="0 0 40 40" className="w-8 h-8">
                  <path d="M20 5 C20 5, 32 20, 32 26 C32 32, 27 37, 20 37 C13 37, 8 32, 8 26 C8 20, 20 5, 20 5Z" fill="#fecaca" />
                </svg>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Stats Section */}
        <motion.div
          className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-red-100 text-center hover:shadow-md transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-red-50 mb-3">
                  <Icon className="h-5 w-5 text-red-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
              </div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
