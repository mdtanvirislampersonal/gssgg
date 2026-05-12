'use client'

import { Droplets, Heart, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <Droplets className="h-6 w-6 text-red-600" />
              <span className="text-lg font-bold text-red-600">রক্তদান</span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Connecting blood donors with those in need. Every drop counts, every donation saves a life.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <span className="text-sm text-gray-500 hover:text-red-600 cursor-pointer transition-colors">Find Donors</span>
              </li>
              <li>
                <span className="text-sm text-gray-500 hover:text-red-600 cursor-pointer transition-colors">Blood Requests</span>
              </li>
              <li>
                <span className="text-sm text-gray-500 hover:text-red-600 cursor-pointer transition-colors">Register as Donor</span>
              </li>
            </ul>
          </div>

          {/* Blood Groups */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Blood Groups</h3>
            <div className="flex flex-wrap gap-2">
              {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((group) => (
                <span
                  key={group}
                  className="px-2 py-1 text-xs font-medium bg-red-50 text-red-600 rounded-md"
                >
                  {group}
                </span>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Contact</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-sm text-gray-500">
                <Phone className="h-4 w-4" />
                <span>Emergency: 999</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-500">
                <Heart className="h-4 w-4" />
                <span>Donate Blood, Save Lives</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} রক্তদান. All rights reserved.
          </p>
          <p className="text-sm text-gray-400">
            Made with <Heart className="inline-block h-3 w-3 text-red-500 mx-1" /> for humanity
          </p>
        </div>
      </div>
    </footer>
  )
}
