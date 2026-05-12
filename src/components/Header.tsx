'use client'

import { useState } from 'react'
import { Droplets, Menu, LogOut, User, LayoutDashboard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAppStore } from '@/lib/store'

export default function Header() {
  const { currentUser, currentView, setCurrentView, setAuthModal, logout } = useAppStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = [
    { label: 'Home', view: 'home' as const },
    { label: 'Find Donors', view: 'donors' as const },
    { label: 'Blood Requests', view: 'requests' as const },
  ]

  const handleNavClick = (view: 'home' | 'dashboard' | 'donors' | 'requests' | 'profile') => {
    setCurrentView(view)
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <Droplets className="h-7 w-7 text-red-600" />
          <span className="text-xl font-bold text-red-600">রক্তদান</span>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => handleNavClick(item.view)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === item.view
                  ? 'bg-red-50 text-red-600'
                  : 'text-gray-600 hover:text-red-600 hover:bg-red-50/50'
              }`}
            >
              {item.label}
            </button>
          ))}
          {currentUser && (
            <button
              onClick={() => handleNavClick('dashboard')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'dashboard'
                  ? 'bg-red-50 text-red-600'
                  : 'text-gray-600 hover:text-red-600 hover:bg-red-50/50'
              }`}
            >
              Dashboard
            </button>
          )}
        </nav>

        {/* Desktop Auth Section */}
        <div className="hidden md:flex items-center gap-3">
          {currentUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-red-100 text-red-600 font-semibold">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">{currentUser.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleNavClick('dashboard')}>
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleNavClick('profile')}>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button
                variant="ghost"
                onClick={() => setAuthModal('login')}
                className="text-gray-600"
              >
                Login
              </Button>
              <Button
                onClick={() => setAuthModal('register')}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Register
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px]">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <Droplets className="h-5 w-5 text-red-600" />
                <span className="text-red-600">রক্তদান</span>
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-2 mt-4 px-4">
              {navItems.map((item) => (
                <SheetClose asChild key={item.view}>
                  <button
                    onClick={() => handleNavClick(item.view)}
                    className={`px-4 py-3 rounded-lg text-left text-sm font-medium transition-colors ${
                      currentView === item.view
                        ? 'bg-red-50 text-red-600'
                        : 'text-gray-600 hover:text-red-600 hover:bg-red-50/50'
                    }`}
                  >
                    {item.label}
                  </button>
                </SheetClose>
              ))}
              {currentUser && (
                <>
                  <SheetClose asChild>
                    <button
                      onClick={() => handleNavClick('dashboard')}
                      className={`px-4 py-3 rounded-lg text-left text-sm font-medium transition-colors ${
                        currentView === 'dashboard'
                          ? 'bg-red-50 text-red-600'
                          : 'text-gray-600 hover:text-red-600 hover:bg-red-50/50'
                      }`}
                    >
                      Dashboard
                    </button>
                  </SheetClose>
                  <SheetClose asChild>
                    <button
                      onClick={() => handleNavClick('profile')}
                      className={`px-4 py-3 rounded-lg text-left text-sm font-medium transition-colors ${
                        currentView === 'profile'
                          ? 'bg-red-50 text-red-600'
                          : 'text-gray-600 hover:text-red-600 hover:bg-red-50/50'
                      }`}
                    >
                      Profile
                    </button>
                  </SheetClose>
                </>
              )}
              <div className="border-t pt-4 mt-2">
                {currentUser ? (
                  <SheetClose asChild>
                    <button
                      onClick={() => {
                        logout()
                        setMobileOpen(false)
                      }}
                      className="w-full px-4 py-3 rounded-lg text-left text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="inline-block mr-2 h-4 w-4" />
                      Logout
                    </button>
                  </SheetClose>
                ) : (
                  <div className="flex flex-col gap-2">
                    <SheetClose asChild>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setAuthModal('login')
                          setMobileOpen(false)
                        }}
                        className="w-full"
                      >
                        Login
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button
                        onClick={() => {
                          setAuthModal('register')
                          setMobileOpen(false)
                        }}
                        className="w-full bg-red-600 hover:bg-red-700 text-white"
                      >
                        Register
                      </Button>
                    </SheetClose>
                  </div>
                )}
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
