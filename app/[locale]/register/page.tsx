"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/hooks/use-i18n'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { LanguageSwitcher } from '@/components/ui/language-switcher'
import { ThemeToggle } from '@/components/theme-toggle'
import { Loader2, Shield, ArrowLeft } from 'lucide-react'

export default function RegisterPage() {
  const { t, locale } = useI18n()
  const router = useRouter()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError('')
  }

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setError(t('auth.fullName') + ' is required')
      return false
    }
    
    if (!formData.email.trim()) {
      setError(t('auth.email') + ' is required')
      return false
    }
    
    if (!formData.email.includes('@')) {
      setError(locale === 'hi' ? 'कृपया एक वैध ईमेल पता दर्ज करें' : 'Please enter a valid email address')
      return false
    }
    
    if (!formData.password) {
      setError(t('auth.password') + ' is required')
      return false
    }
    
    if (formData.password.length < 6) {
      setError(locale === 'hi' ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए' : 'Password must be at least 6 characters long')
      return false
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError(locale === 'hi' ? 'पासवर्ड मेल नहीं खाते' : 'Passwords do not match')
      return false
    }
    
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setIsLoading(true)
    setError('')
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // For demo purposes, just show success message
      setSuccess(t('auth.accountCreated'))
      setTimeout(() => {
        router.push(`/${locale}`)
      }, 2000)
      
    } catch (err) {
      setError(locale === 'hi' ? 'पंजीकरण में त्रुटि हुई। कृपया पुनः प्रयास करें।' : 'Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleBackToLogin = () => {
    router.push(`/${locale}`)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center relative">
          <div className="absolute top-4 left-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToLogin}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {locale === 'hi' ? 'वापस' : 'Back'}
            </Button>
          </div>
          <div className="absolute top-4 right-4 flex gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          <div className="flex justify-center mb-4 mt-8">
            <div className="p-3 bg-primary rounded-full">
              <Shield className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">{t('auth.registerTitle')}</CardTitle>
          <CardDescription>{t('auth.registerDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">{t('auth.fullName')}</Label>
              <Input
                id="fullName"
                type="text"
                placeholder={locale === 'hi' ? 'अपना पूरा नाम दर्ज करें' : 'Enter your full name'}
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                id="email"
                type="email"
                placeholder={locale === 'hi' ? 'आपका ईमेल पता' : 'your@email.com'}
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <Input
                id="password"
                type="password"
                placeholder={locale === 'hi' ? 'पासवर्ड चुनें' : 'Choose a password'}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('auth.confirmPassword')}</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder={locale === 'hi' ? 'पासवर्ड की पुष्टि करें' : 'Confirm your password'}
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="border-green-200 bg-green-50">
                <AlertDescription className="text-green-800">{success}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {locale === 'hi' ? 'पंजीकरण हो रहा है...' : 'Creating account...'}
                </>
              ) : (
                t('auth.register')
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {t('auth.alreadyHaveAccount')}{' '}
              <button
                onClick={handleBackToLogin}
                className="font-medium text-primary hover:underline"
                disabled={isLoading}
              >
                {t('auth.signIn')}
              </button>
            </p>
          </div>

          <div className="mt-6 p-4 bg-muted rounded-lg">
            <p className="text-xs font-medium mb-2">
              {locale === 'hi' ? 'पंजीकरण नोट:' : 'Registration Note:'}
            </p>
            <div className="text-xs space-y-1 text-muted-foreground">
              <p>
                {locale === 'hi' 
                  ? '• यह एक डेमो एप्लिकेशन है'
                  : '• This is a demo application'
                }
              </p>
              <p>
                {locale === 'hi' 
                  ? '• वास्तविक खाता नहीं बनाया जाएगा'
                  : '• No actual account will be created'
                }
              </p>
              <p>
                {locale === 'hi' 
                  ? '• डेमो क्रेडेंशियल का उपयोग करें'
                  : '• Use demo credentials for testing'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
