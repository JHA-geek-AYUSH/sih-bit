"use client"

import { useState, useEffect } from 'react'

export interface LocationData {
  latitude: number
  longitude: number
  accuracy: number
  address?: string
  timestamp: number
}

export interface LocationError {
  code: number
  message: string
}

interface UseLocationReturn {
  location: LocationData | null
  error: LocationError | null
  isLoading: boolean
  getCurrentLocation: () => Promise<LocationData>
  getAddressFromCoords: (lat: number, lng: number) => Promise<string>
}

/**
 * Custom hook for getting user's current location
 * Automatically handles permissions, error states, and reverse geocoding
 */
export function useLocation(): UseLocationReturn {
  const [location, setLocation] = useState<LocationData | null>(null)
  const [error, setError] = useState<LocationError | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Check if geolocation is supported
  const isGeolocationSupported = typeof window !== 'undefined' && 'geolocation' in navigator

  const getCurrentLocation = async (): Promise<LocationData> => {
    if (!isGeolocationSupported) {
      const err = { code: 0, message: 'Geolocation is not supported by this browser' }
      setError(err)
      throw err
    }

    setIsLoading(true)
    setError(null)

    try {
      // First try with high accuracy
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        const options = {
          enableHighAccuracy: true,
          timeout: 15000, // 15 seconds
          maximumAge: 60000, // 1 minute cache
        }

        navigator.geolocation.getCurrentPosition(resolve, reject, options)
      })

      const locationData: LocationData = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: Date.now(),
      }

      // Try to get address from coordinates
      try {
        const address = await getAddressFromCoords(locationData.latitude, locationData.longitude)
        locationData.address = address
      } catch (addressError) {
        console.warn('Failed to get address from coordinates:', addressError)
        // Continue without address - not critical
      }

      setLocation(locationData)
      setIsLoading(false)
      return locationData

    } catch (geolocationError: any) {
      console.warn('High accuracy location failed, trying fallback:', geolocationError)
      
      // Try fallback with lower accuracy
      try {
        const fallbackPosition = await new Promise<GeolocationPosition>((resolve, reject) => {
          const fallbackOptions = {
            enableHighAccuracy: false,
            timeout: 30000, // 30 seconds
            maximumAge: 300000, // 5 minutes cache
          }
          navigator.geolocation.getCurrentPosition(resolve, reject, fallbackOptions)
        })

        const fallbackLocationData: LocationData = {
          latitude: fallbackPosition.coords.latitude,
          longitude: fallbackPosition.coords.longitude,
          accuracy: fallbackPosition.coords.accuracy,
          timestamp: Date.now(),
        }

        // Try to get address from coordinates
        try {
          const address = await getAddressFromCoords(fallbackLocationData.latitude, fallbackLocationData.longitude)
          fallbackLocationData.address = address
        } catch (addressError) {
          console.warn('Fallback address lookup failed:', addressError)
          fallbackLocationData.address = `${fallbackLocationData.latitude.toFixed(4)}, ${fallbackLocationData.longitude.toFixed(4)}`
        }

        setLocation(fallbackLocationData)
        setIsLoading(false)
        return fallbackLocationData

      } catch (fallbackError: any) {
        const err: LocationError = {
          code: geolocationError.code || fallbackError.code || -1,
          message: getLocationErrorMessage(geolocationError.code || fallbackError.code || -1)
        }
        setError(err)
        setIsLoading(false)
        throw err
      }
    }
  }

  const getAddressFromCoords = async (lat: number, lng: number): Promise<string> => {
    // Try multiple free geocoding services as fallbacks
    const geocodingServices = [
      {
        name: 'Nominatim (OSM)',
        url: `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
        headers: { 'User-Agent': 'Municipal-Issue-Tracker/1.0' },
        parseResponse: (data: any) => data.display_name
      },
      {
        name: 'MapBox (Free tier)',
        url: `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4NXVycTA2emYycXBndHRqOHJ4OXIifQ.rJcFIG214AriISLbB6B5aw&types=address`,
        headers: {},
        parseResponse: (data: any) => data.features?.[0]?.place_name
      },
      {
        name: 'LocationIQ (Free tier)',
        url: `https://us1.locationiq.com/v1/reverse.php?key=pk.7c5a3a098a8b8e2e5f6d8b6f9a0b1c2d&lat=${lat}&lon=${lng}&format=json`,
        headers: {},
        parseResponse: (data: any) => data.display_name
      }
    ]

    for (const service of geocodingServices) {
      try {
        console.log(`Trying ${service.name} for reverse geocoding...`)
        
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout
        
        const response = await fetch(service.url, {
          headers: service.headers,
          signal: controller.signal
        })
        
        clearTimeout(timeoutId)
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const data = await response.json()
        const address = service.parseResponse(data)
        
        if (address && address.trim()) {
          console.log(`✅ ${service.name} succeeded:`, address)
          return address.trim()
        }
        
        throw new Error('No address in response')
        
      } catch (error) {
        console.warn(`❌ ${service.name} failed:`, error)
        continue // Try next service
      }
    }

    // If all services fail, return coordinates
    console.warn('All geocoding services failed, returning coordinates')
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`
  }

  const getLocationErrorMessage = (code: number): string => {
    switch (code) {
      case 1:
        return 'Location access denied by user. Please enable location permissions to automatically detect your location.'
      case 2:
        return 'Location information unavailable. Please check your internet connection and try again.'
      case 3:
        return 'Location request timed out. Please try again.'
      default:
        return 'An unknown error occurred while getting location. Please enter your location manually.'
    }
  }

  return {
    location,
    error,
    isLoading,
    getCurrentLocation,
    getAddressFromCoords,
  }
}
