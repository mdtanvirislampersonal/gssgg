'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Droplets } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAppStore, type BloodGroup } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your password'),
  phone: z.string().min(11, 'Please enter a valid phone number'),
  bloodGroup: z.string().min(1, 'Please select your blood group'),
  age: z.string().min(1, 'Please enter your age'),
  gender: z.string().min(1, 'Please select your gender'),
  address: z.string().optional(),
  district: z.string().optional(),
  isDonor: z.boolean().default(false),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type LoginFormData = z.infer<typeof loginSchema>
type RegisterFormData = z.infer<typeof registerSchema>

const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const districts = [
  'Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Sylhet', 'Rangpur', 'Barisal', 'Mymensingh',
  'Comilla', 'Gazipur', 'Narayanganj', 'Tangail', 'Jessore', 'Cox\'s Bazar', 'Bogra',
]

export default function AuthModal() {
  const { authModal, setAuthModal, setCurrentUser, setCurrentView } = useAppStore()
  const { toast } = useToast()
  const [isLoginLoading, setIsLoginLoading] = useState(false)
  const [isRegisterLoading, setIsRegisterLoading] = useState(false)

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '', email: '', password: '', confirmPassword: '',
      phone: '', bloodGroup: '', age: '', gender: '', address: '', district: '', isDonor: false,
    },
  })

  const isOpen = authModal !== null

  const handleClose = () => {
    setAuthModal(null)
    loginForm.reset()
    registerForm.reset()
  }

  const switchMode = () => {
    setAuthModal(authModal === 'login' ? 'register' : 'login')
    loginForm.reset()
    registerForm.reset()
  }

  const onLoginSubmit = async (data: LoginFormData) => {
    setIsLoginLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (res.ok) {
        setCurrentUser(result.user)
        setAuthModal(null)
        setCurrentView('dashboard')
        loginForm.reset()
        toast({ title: 'Welcome back!', description: `Logged in as ${result.user.name}` })
      } else {
        toast({ title: 'Login failed', description: result.error || 'Invalid credentials', variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' })
    } finally {
      setIsLoginLoading(false)
    }
  }

  const onRegisterSubmit = async (data: RegisterFormData) => {
    setIsRegisterLoading(true)
    try {
      const { confirmPassword, ...submitData } = data
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      })
      const result = await res.json()
      if (res.ok) {
        setCurrentUser(result.user)
        setAuthModal(null)
        setCurrentView('dashboard')
        registerForm.reset()
        toast({ title: 'Welcome!', description: 'Account created successfully' })
      } else {
        toast({ title: 'Registration failed', description: result.error || 'Please check your information', variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' })
    } finally {
      setIsRegisterLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose() }}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Droplets className="h-5 w-5 text-red-600" />
            <span className="text-red-600">{authModal === 'login' ? 'Login' : 'Create Account'}</span>
          </DialogTitle>
          <DialogDescription>
            {authModal === 'login'
              ? 'Sign in to your account to continue'
              : 'Join our community of blood donors and recipients'}
          </DialogDescription>
        </DialogHeader>

        {authModal === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                placeholder="your@email.com"
                {...loginForm.register('email')}
                className={loginForm.formState.errors.email ? 'border-red-500' : ''}
              />
              {loginForm.formState.errors.email && (
                <p className="text-xs text-red-500">{loginForm.formState.errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                placeholder="••••••••"
                {...loginForm.register('password')}
                className={loginForm.formState.errors.password ? 'border-red-500' : ''}
              />
              {loginForm.formState.errors.password && (
                <p className="text-xs text-red-500">{loginForm.formState.errors.password.message}</p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white"
              disabled={isLoginLoading}
            >
              {isLoginLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
            <p className="text-center text-sm text-gray-500">
              Don&apos;t have an account?{' '}
              <button type="button" onClick={switchMode} className="text-red-600 font-medium hover:underline">
                Register here
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reg-name">Full Name</Label>
              <Input
                id="reg-name"
                placeholder="Enter your full name"
                {...registerForm.register('name')}
                className={registerForm.formState.errors.name ? 'border-red-500' : ''}
              />
              {registerForm.formState.errors.name && (
                <p className="text-xs text-red-500">{registerForm.formState.errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-email">Email</Label>
              <Input
                id="reg-email"
                type="email"
                placeholder="your@email.com"
                {...registerForm.register('email')}
                className={registerForm.formState.errors.email ? 'border-red-500' : ''}
              />
              {registerForm.formState.errors.email && (
                <p className="text-xs text-red-500">{registerForm.formState.errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="reg-password">Password</Label>
                <Input
                  id="reg-password"
                  type="password"
                  placeholder="••••••••"
                  {...registerForm.register('password')}
                  className={registerForm.formState.errors.password ? 'border-red-500' : ''}
                />
                {registerForm.formState.errors.password && (
                  <p className="text-xs text-red-500">{registerForm.formState.errors.password.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-confirm">Confirm</Label>
                <Input
                  id="reg-confirm"
                  type="password"
                  placeholder="••••••••"
                  {...registerForm.register('confirmPassword')}
                  className={registerForm.formState.errors.confirmPassword ? 'border-red-500' : ''}
                />
                {registerForm.formState.errors.confirmPassword && (
                  <p className="text-xs text-red-500">{registerForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-phone">Phone Number</Label>
              <Input
                id="reg-phone"
                placeholder="01XXXXXXXXX"
                {...registerForm.register('phone')}
                className={registerForm.formState.errors.phone ? 'border-red-500' : ''}
              />
              {registerForm.formState.errors.phone && (
                <p className="text-xs text-red-500">{registerForm.formState.errors.phone.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Select
                  onValueChange={(value) => registerForm.setValue('bloodGroup', value)}
                  defaultValue={registerForm.getValues('bloodGroup')}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodGroups.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {registerForm.formState.errors.bloodGroup && (
                  <p className="text-xs text-red-500">{registerForm.formState.errors.bloodGroup.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select
                  onValueChange={(value) => registerForm.setValue('gender', value)}
                  defaultValue={registerForm.getValues('gender')}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {registerForm.formState.errors.gender && (
                  <p className="text-xs text-red-500">{registerForm.formState.errors.gender.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="reg-age">Age</Label>
                <Input
                  id="reg-age"
                  type="number"
                  placeholder="Age"
                  {...registerForm.register('age')}
                  className={registerForm.formState.errors.age ? 'border-red-500' : ''}
                />
                {registerForm.formState.errors.age && (
                  <p className="text-xs text-red-500">{registerForm.formState.errors.age.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>District</Label>
                <Select
                  onValueChange={(value) => registerForm.setValue('district', value)}
                  defaultValue={registerForm.getValues('district')}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select" />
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-address">Address</Label>
              <Input
                id="reg-address"
                placeholder="Your address"
                {...registerForm.register('address')}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="reg-isDonor"
                checked={registerForm.watch('isDonor')}
                onCheckedChange={(checked) => registerForm.setValue('isDonor', checked === true)}
              />
              <Label htmlFor="reg-isDonor" className="text-sm cursor-pointer">
                I want to register as a blood donor
              </Label>
            </div>

            <Button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white"
              disabled={isRegisterLoading}
            >
              {isRegisterLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>

            <p className="text-center text-sm text-gray-500">
              Already have an account?{' '}
              <button type="button" onClick={switchMode} className="text-red-600 font-medium hover:underline">
                Sign in
              </button>
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
