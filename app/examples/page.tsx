'use client'

import React from 'react'
import {
  ThemeToggle,
  ThemeToggleDropdown,
  ThemeSwitch,
  FloatingThemeToggle,
  ThemeIndicator,
  useThemeAware
} from '../../components/theme-toggle'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Separator } from '../../components/ui/separator'
import { Skeleton } from '../../components/ui/skeleton'

// Heavy component example
function HeavyComponent({ data }: { data: string }) {
  // Simulate expensive computation
  const expensiveValue = React.useMemo(() => {
    let result = 0
    for (let i = 0; i < 100000; i++) {
      result += Math.random()
    }
    return result
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Heavy Component</CardTitle>
        <CardDescription>This component simulates expensive computation</CardDescription>
      </CardHeader>
      <CardContent>
        <p>Data: {data}</p>
        <p>Expensive calculation result: {expensiveValue.toFixed(2)}</p>
      </CardContent>
    </Card>
  )
}

// Theme-aware component example
function ThemeAwareComponent() {
  const { isDark, isLight, isSystem, theme, resolvedTheme } = useThemeAware()

  if (!theme) return <Skeleton className="h-20 w-full" />

  return (
    <Card className={`border-2 ${isDark ? 'border-yellow-500' : 'border-blue-500'}`}>
      <CardContent className="pt-6">
        <h3 className="text-lg font-semibold mb-2">Theme-Aware Component</h3>
        <div className="space-y-2 text-sm">
          <p>Current theme: <Badge variant="secondary">{theme}</Badge></p>
          <p>Resolved theme: <Badge variant="secondary">{resolvedTheme}</Badge></p>
          <p>Is dark: <Badge variant={isDark ? "default" : "outline"}>{isDark.toString()}</Badge></p>
          <p>Is light: <Badge variant={isLight ? "default" : "outline"}>{isLight.toString()}</Badge></p>
          <p>Is system: <Badge variant={isSystem ? "default" : "outline"}>{isSystem.toString()}</Badge></p>
        </div>
      </CardContent>
    </Card>
  )
}

export default function ExamplesPage() {
  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4">Theme Toggle Examples</h1>
        <p className="text-muted-foreground">
          Comprehensive examples showcasing theme switching functionality
        </p>
        <div className="flex justify-center mt-4">
          <ThemeIndicator />
        </div>
      </div>

      {/* Theme Toggle Examples */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Theme Toggle Components</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Simple Toggle</CardTitle>
            </CardHeader>
            <CardContent>
              <ThemeToggle />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Dropdown Toggle</CardTitle>
            </CardHeader>
            <CardContent>
              <ThemeToggleDropdown />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Switch Style</CardTitle>
            </CardHeader>
            <CardContent>
              <ThemeSwitch />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Theme Aware</CardTitle>
            </CardHeader>
            <CardContent>
              <ThemeAwareComponent />
            </CardContent>
          </Card>
        </div>
      </section>

      <Separator />

      {/* Component Examples */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Component Examples</h2>
        <div className="space-y-6">
          <HeavyComponent data="Example component data!" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <h4 className="font-semibold">Example Card #{i + 1}</h4>
                  <p className="text-muted-foreground">
                    This is an example card component for demonstration.
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Floating Theme Toggle */}
      <FloatingThemeToggle />
    </div>
  )
}
