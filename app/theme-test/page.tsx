'use client'

import { ThemeToggle, ThemeToggleDropdown, ThemeSwitch, ThemeIndicator } from '../../components/theme-toggle'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

export default function ThemeTestPage() {
  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Theme Toggle Test Page</h1>
          <p className="text-muted-foreground">
            Test all theme toggle variations on this page
          </p>
          <div className="mt-4">
            <ThemeIndicator />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Simple Toggle</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <ThemeToggle />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dropdown Toggle</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <ThemeToggleDropdown />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Switch Style</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <ThemeSwitch />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Theme Demonstration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-foreground">This is primary text that changes with the theme.</p>
            <p className="text-muted-foreground">This is muted text that also adapts to the theme.</p>
            <div className="p-4 bg-muted rounded-lg">
              <p>This box uses muted background color.</p>
            </div>
            <div className="p-4 bg-card border rounded-lg">
              <p>This is a card background with border.</p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground">
          <p>Go back to <a href="/" className="underline hover:text-foreground">Home</a> or visit <a href="/dashboard" className="underline hover:text-foreground">Dashboard</a></p>
        </div>
      </div>
    </div>
  )
}
