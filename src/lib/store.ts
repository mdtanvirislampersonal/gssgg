'use client'

import { create } from 'zustand'

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-'

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  bloodGroup?: BloodGroup
  age?: number
  gender?: string
  address?: string
  district?: string
  isDonor: boolean
  isAvailable?: boolean
  lastDonationDate?: string
  createdAt: string
}

export type ViewType = 'home' | 'dashboard' | 'donors' | 'requests' | 'profile'
export type AuthModalType = null | 'login' | 'register'

interface AppState {
  currentUser: User | null
  currentView: ViewType
  authModal: AuthModalType
  isLoadingAuth: boolean
  setCurrentUser: (user: User | null) => void
  setCurrentView: (view: ViewType) => void
  setAuthModal: (modal: AuthModalType) => void
  logout: () => void
  checkAuth: () => Promise<void>
}

export const useAppStore = create<AppState>((set) => ({
  currentUser: null,
  currentView: 'home',
  authModal: null,
  isLoadingAuth: true,

  setCurrentUser: (user) => set({ currentUser: user }),

  setCurrentView: (view) => set({ currentView: view }),

  setAuthModal: (modal) => set({ authModal: modal }),

  logout: async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // ignore errors on logout
    }
    set({ currentUser: null, currentView: 'home' })
  },

  checkAuth: async () => {
    set({ isLoadingAuth: true })
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        set({ currentUser: data.user, isLoadingAuth: false })
      } else {
        set({ currentUser: null, isLoadingAuth: false })
      }
    } catch {
      set({ currentUser: null, isLoadingAuth: false })
    }
  },
}))
