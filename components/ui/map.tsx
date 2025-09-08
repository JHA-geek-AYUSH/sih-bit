"use client"

import dynamic from 'next/dynamic'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MapPin, Navigation, ExternalLink, Loader2 } from 'lucide-react'

// Dynamically import map components to avoid SSR issues
const MapContainer = dynamic(() => import('react-leaflet').then((mod) => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then((mod) => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then((mod) => mod.Marker), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then((mod) => mod.Popup), { ssr: false })

interface LocationData {
  lat?: number
  lng?: number
  latitude?: number
  longitude?: number
  address?: string
  accuracy?: number
}

interface MapComponentProps {
  location: LocationData | string | null
  title?: string
  height?: string
  showControls?: boolean
  showLocationInfo?: boolean
  className?: string
}

export function MapComponent({
  location,
  title = "Location",
  height = "300px",
  showControls = true,
  showLocationInfo = true,
  className = "",
}: MapComponentProps) {
  const [isMapLoading, setIsMapLoading] = useState(true)

  // Fix Leaflet marker icons (common issue with Next.js)
  useEffect(() => {
    // Dynamically import Leaflet to ensure it runs only on the client-side
    import('leaflet').then(L => {
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });
    });
  }, [])

  // Parse location data
  const getLocationCoords = () => {
    if (!location) return null
    
    if (typeof location === 'string') {
      // If it's just a string address, return null (no coords)
      return { address: location, lat: null, lng: null }
    }
    
    const lat = location.lat || location.latitude || null
    const lng = location.lng || location.longitude || null
    const address = location.address || null
    const accuracy = location.accuracy || null
    
    return { lat, lng, address, accuracy }
  }

  const coords = getLocationCoords()

  // Default map center (India - Darbhanga area based on earlier logs)
  const defaultCenter = { lat: 26.1542, lng: 85.8955 }
  const mapCenter = coords?.lat && coords?.lng ? { lat: coords.lat, lng: coords.lng } : defaultCenter

  const openInGoogleMaps = () => {
    if (coords?.lat && coords?.lng) {
      const url = `https://www.google.com/maps?q=${coords.lat},${coords.lng}`
      window.open(url, '_blank')
    } else if (coords?.address) {
      const url = `https://www.google.com/maps/search/${encodeURIComponent(coords.address)}`
      window.open(url, '_blank')
    }
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          const url = `https://www.google.com/maps?q=${latitude},${longitude}`
          window.open(url, '_blank')
        },
        (error) => {
          console.error('Error getting current location:', error)
          let message = 'Could not get your current location. '
          switch (error.code) {
            case 1:
              message += 'Please enable location permissions in your browser settings.'
              break
            case 2:
              message += 'Location information is unavailable. Please check your connection.'
              break
            case 3:
              message += 'Location request timed out. Please try again.'
              break
            default:
              message += 'Please check location permissions.'
          }
          alert(message)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      )
    } else {
      alert('Geolocation is not supported by this browser. Please enter your location manually.')
    }
  }

  if (!location) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`bg-muted rounded-lg flex items-center justify-center`} style={{ height }}>
            <div className="text-center text-muted-foreground">
              <MapPin className="h-12 w-12 mx-auto mb-2" />
              <p>No location data available</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {title}
          </CardTitle>
          {showControls && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={openInGoogleMaps}
                disabled={!coords?.lat && !coords?.address}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View in Maps
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={getCurrentLocation}
              >
                <Navigation className="h-4 w-4 mr-2" />
                My Location
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Location Information */}
        {showLocationInfo && (
          <div className="space-y-2">
            {coords?.address && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium text-sm">{coords.address}</p>
                </div>
              </div>
            )}
            
            {coords?.lat && coords?.lng && (
              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                <Badge variant="outline">
                  Lat: {coords.lat.toFixed(6)}
                </Badge>
                <Badge variant="outline">
                  Lng: {coords.lng.toFixed(6)}
                </Badge>
                {coords.accuracy && (
                  <Badge variant="outline" className="text-amber-600 border-amber-600">
                    ±{Math.round(coords.accuracy)}m accuracy
                  </Badge>
                )}
              </div>
            )}

            {!coords?.lat && !coords?.lng && coords?.address && (
              <Badge variant="outline" className="text-amber-600 border-amber-600">
                Address only - no coordinates
              </Badge>
            )}
          </div>
        )}

        {/* Map Container */}
        <div className="relative rounded-lg overflow-hidden border">
          {coords?.lat && coords?.lng ? (
            <div style={{ height, width: '100%' }}>
              {isMapLoading && (
                <div className="absolute inset-0 bg-muted flex items-center justify-center z-10">
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Loading map...</p>
                  </div>
                </div>
              )}
              
              <MapContainer
                center={[mapCenter.lat, mapCenter.lng]}
                zoom={15}
                style={{ height: '100%', width: '100%' }}
                onReady={() => setIsMapLoading(false)}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[coords.lat, coords.lng]}>
                  <Popup>
                    <div className="p-2">
                      <p className="font-medium">{coords.address || 'Location'}</p>
                      <p className="text-sm text-muted-foreground">
                        {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
                      </p>
                      {coords.accuracy && (
                        <p className="text-xs text-muted-foreground">
                          Accuracy: ±{Math.round(coords.accuracy)}m
                        </p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          ) : (
            // Fallback when no coordinates are available
            <div 
              className="bg-muted flex items-center justify-center"
              style={{ height }}
            >
              <div className="text-center text-muted-foreground p-4">
                <MapPin className="h-12 w-12 mx-auto mb-2" />
                <p className="font-medium">Location: {coords?.address || 'Not specified'}</p>
                <p className="text-sm">No coordinates available</p>
                {coords?.address && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={openInGoogleMaps}
                    className="mt-2"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Search in Maps
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
