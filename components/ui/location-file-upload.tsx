"use client"

import React, { useState, useCallback, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/components/ui/use-toast'
import { useLocation, type LocationData } from '@/hooks/use-location'
import { 
  Upload, 
  MapPin, 
  X, 
  FileImage, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Navigation
} from 'lucide-react'

export interface FileWithLocation extends File {
  preview?: string
  location?: LocationData
}

interface LocationFileUploadProps {
  onFilesChange: (files: FileWithLocation[]) => void
  onLocationChange: (location: LocationData | null) => void
  maxFiles?: number
  maxSize?: number // in bytes
  accept?: string[]
  disabled?: boolean
  autoGetLocation?: boolean // Whether to auto-fetch location when files are selected
  showLocationInput?: boolean // Whether to show manual location input
  existingLocation?: string // Pre-filled location
  className?: string
}

export function LocationFileUpload({
  onFilesChange,
  onLocationChange,
  maxFiles = 5,
  maxSize = 10 * 1024 * 1024, // 10MB
  accept = ['image/*'],
  disabled = false,
  autoGetLocation = true,
  showLocationInput = true,
  existingLocation = '',
  className = '',
}: LocationFileUploadProps) {
  const [files, setFiles] = useState<FileWithLocation[]>([])
  const [manualLocation, setManualLocation] = useState(existingLocation)
  const [isLocationConfirmed, setIsLocationConfirmed] = useState(false)
  
  const { 
    location, 
    error: locationError, 
    isLoading: isLocationLoading, 
    getCurrentLocation 
  } = useLocation()

  // Auto-fetch location when files are first added
  const handleFilesAdded = useCallback(async (newFiles: File[]) => {
    if (disabled) return

    const filesWithPreviews = newFiles.map(file => {
      const fileWithLocation = file as FileWithLocation
      fileWithLocation.preview = URL.createObjectURL(file)
      return fileWithLocation
    })

    const updatedFiles = [...files, ...filesWithPreviews].slice(0, maxFiles)
    setFiles(updatedFiles)
    onFilesChange(updatedFiles)

    // Auto-fetch location if enabled and no location set yet
    if (autoGetLocation && !location && !isLocationConfirmed && files.length === 0) {
      try {
        const currentLocation = await getCurrentLocation()
        
        // Attach location to all files
        const filesWithLocation = updatedFiles.map(file => {
          file.location = currentLocation
          return file
        })
        
        setFiles(filesWithLocation)
        onFilesChange(filesWithLocation)
        onLocationChange(currentLocation)
        
        if (currentLocation.address) {
          setManualLocation(currentLocation.address)
        }
        
        toast({
          title: "📍 Location Added",
          description: `Files tagged with your current location: ${currentLocation.address || `${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`}`,
          duration: 5000,
        })
      } catch (error: any) {
        console.warn('Failed to get location:', error)
        
        let errorTitle = "📍 Location Not Available"
        let errorDescription = "Please enter your location manually below."
        
        if (error.code === 1) {
          errorTitle = "🚫 Permission Denied"
          errorDescription = "Location access was denied. Please enable location permissions in your browser and try again, or enter location manually."
        } else if (error.code === 2) {
          errorTitle = "📡 Location Unavailable"
          errorDescription = "Your location could not be determined. Please check your internet connection or enter location manually."
        } else if (error.code === 3) {
          errorTitle = "⏱️ Timeout"
          errorDescription = "Location request timed out. Please try again or enter location manually."
        }
        
        toast({
          variant: "default",
          title: errorTitle,
          description: errorDescription,
          duration: 6000,
        })
      }
    }
  }, [files, maxFiles, disabled, autoGetLocation, location, isLocationConfirmed, onFilesChange, onLocationChange, getCurrentLocation])

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    // Handle rejected files
    if (rejectedFiles.length > 0) {
      const errors = rejectedFiles.map(rejection => 
        `${rejection.file.name}: ${rejection.errors.map((e: any) => e.message).join(', ')}`
      ).join('\n')
      
      toast({
        variant: "destructive",
        title: "Upload Error",
        description: errors,
      })
    }

    // Handle accepted files
    if (acceptedFiles.length > 0) {
      handleFilesAdded(acceptedFiles)
    }
  }, [handleFilesAdded])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    maxSize,
    maxFiles: maxFiles - files.length,
    disabled: disabled || files.length >= maxFiles,
  })

  const removeFile = (index: number) => {
    if (disabled) return
    
    const newFiles = files.filter((_, i) => i !== index)
    setFiles(newFiles)
    onFilesChange(newFiles)
    
    // Revoke object URL to prevent memory leaks
    if (files[index].preview) {
      URL.revokeObjectURL(files[index].preview!)
    }
  }

  const handleManualLocationSubmit = () => {
    if (!manualLocation.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a location",
      })
      return
    }

    const locationData: LocationData = {
      latitude: 0,
      longitude: 0,
      accuracy: 0,
      address: manualLocation.trim(),
      timestamp: Date.now(),
    }

    // Attach manual location to all files
    const filesWithLocation = files.map(file => {
      file.location = locationData
      return file
    })

    setFiles(filesWithLocation)
    onFilesChange(filesWithLocation)
    onLocationChange(locationData)
    setIsLocationConfirmed(true)

    toast({
      title: "Location Set",
      description: `Files tagged with location: ${manualLocation}`,
    })
  }

  const handleGetCurrentLocation = async () => {
    try {
      const currentLocation = await getCurrentLocation()
      
      // Attach location to all files
      const filesWithLocation = files.map(file => {
        file.location = currentLocation
        return file
      })
      
      setFiles(filesWithLocation)
      onFilesChange(filesWithLocation)
      onLocationChange(currentLocation)
      setIsLocationConfirmed(true)
      
      if (currentLocation.address) {
        setManualLocation(currentLocation.address)
      }
    } catch (error) {
      // Error is already handled by the hook
    }
  }

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => files.forEach(file => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview)
      }
    })
  }, [])

  const hasLocation = location || isLocationConfirmed || manualLocation

  return (
    <div className={`space-y-4 ${className}`}>
      {/* File Upload Zone */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${disabled || files.length >= maxFiles ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />
        <Upload className="h-10 w-10 mx-auto mb-4 text-gray-400" />
        {isDragActive ? (
          <p className="text-blue-600">Drop files here...</p>
        ) : (
          <div>
            <p className="text-gray-600 mb-2">
              Drag & drop files here, or click to select
            </p>
            <p className="text-sm text-gray-400">
              Max {maxFiles} files, {Math.round(maxSize / 1024 / 1024)}MB each
            </p>
            {accept.length > 0 && (
              <p className="text-xs text-gray-400 mt-1">
                Accepts: {accept.join(', ')}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Uploaded Files */}
      {files.length > 0 && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Uploaded Files</Label>
          <div className="max-h-40 overflow-y-auto space-y-2">
            {files.map((file, index) => (
              <Card key={index} className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {file.type.startsWith('image/') && file.preview && (
                      <img 
                        src={file.preview} 
                        alt={file.name}
                        className="h-10 w-10 object-cover rounded flex-shrink-0"
                      />
                    )}
                    {!file.type.startsWith('image/') && (
                      <FileImage className="h-10 w-10 text-gray-400 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(1)} MB
                      </p>
                      {file.location && (
                        <div className="flex items-center space-x-1 mt-1">
                          <MapPin className="h-3 w-3 text-green-600" />
                          <span className="text-xs text-green-600">
                            Location attached
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeFile(index)}
                    disabled={disabled}
                    className="flex-shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Location Section */}
      {files.length > 0 && showLocationInput && (
        <Card className="p-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>Location Information</span>
              </Label>
              {hasLocation && (
                <Badge variant="outline" className="text-green-600 border-green-600 text-xs">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Set
                </Badge>
              )}
            </div>

            <div className="flex gap-2">
              {autoGetLocation && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGetCurrentLocation}
                  disabled={isLocationLoading || disabled}
                  className="flex-shrink-0"
                >
                  {isLocationLoading ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Navigation className="h-4 w-4 mr-1" />
                  )}
                  {isLocationLoading ? 'Getting...' : 'Auto-detect'}
                </Button>
              )}
              <div className="flex-1 flex space-x-2">
                <Input
                  placeholder="Or enter location manually"
                  value={manualLocation}
                  onChange={(e) => setManualLocation(e.target.value)}
                  disabled={disabled}
                  className="text-sm"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleManualLocationSubmit}
                  disabled={disabled || !manualLocation.trim()}
                  className="flex-shrink-0"
                >
                  Set
                </Button>
              </div>
            </div>
            
            {/* Location Detection Status */}
            {locationError && (
              <div className="bg-amber-50 border border-amber-200 rounded p-2 text-xs">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="h-3 w-3 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-amber-800">Location detection failed</p>
                    <p className="text-amber-700">{locationError.message}</p>
                  </div>
                </div>
              </div>
            )}

            {location && (
              <div className="text-xs text-gray-600 bg-gray-50 rounded p-2">
                <p className="font-medium">📍 {location.address || 'Location detected'}</p>
                <p className="text-gray-500">Coordinates: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)} (±{Math.round(location.accuracy)}m)</p>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
