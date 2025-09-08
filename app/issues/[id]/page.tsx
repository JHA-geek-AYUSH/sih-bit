"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Clock,
  Camera,
  MessageSquare,
  CheckCircle,
  AlertTriangle,
  Star,
} from "lucide-react"
import {
  type TimelineEntry,
  getPriorityColor,
  getStatusColor,
  getCategoryIcon,
} from "@/lib/mock-data"
import { type IIssue } from "@/lib/schema"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { LocationFileUpload, type FileWithLocation } from "@/components/ui/location-file-upload"
import type { LocationData } from "@/hooks/use-location"
import { MapComponent } from "@/components/ui/map"
import { usePermissions, PermissionGate } from "@/hooks/use-permissions"
import { UploadService } from "@/lib/upload-service"

/**
 * Issue Detail Page Component
 *
 * BACKEND IMPLEMENTATION NOTES:
 * - Implement real-time issue updates with WebSocket connections
 * - Add image upload functionality with cloud storage integration
 * - Implement comment system with real-time notifications
 * - Add file attachment support for documents and reports
 * - Implement audit trail for all issue modifications
 * - Add email notifications for status changes and assignments
 * - Implement role-based permissions for different actions
 * - Add integration with mapping services for location updates
 * - Implement citizen feedback collection system
 * - Add SLA tracking and automated escalation
 */
function IssueDetailContent() {
  const params = useParams()
  const router = useRouter()
  const issueId = params.id as string
  const { can } = usePermissions()

  const [issue, setIssue] = useState<IIssue | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [newComment, setNewComment] = useState("")
  const [resolutionNotes, setResolutionNotes] = useState("")
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [resolutionFiles, setResolutionFiles] = useState<FileWithLocation[]>([])
  const [resolutionLocation, setResolutionLocation] = useState<LocationData | null>(null)
  const [isResolving, setIsResolving] = useState(false)

  useEffect(() => {
    const fetchIssue = async () => {
      try {
        setIsLoading(true)
        const response = await fetch(`/api/issues/${issueId}`)
        
        if (response.ok) {
          const issueData = await response.json()
          setIssue(issueData)
        } else {
          console.error('Failed to fetch issue')
          setIssue(null)
        }
      } catch (error) {
        console.error('Error fetching issue:', error)
        setIssue(null)
      } finally {
        setIsLoading(false)
      }
    }

    if (issueId) {
      fetchIssue()
    }
  }, [issueId])

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading issue details...</p>
      </div>
    )
  }

  if (!issue) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Issue Not Found</h1>
        <Button onClick={() => router.push("/issues")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Issues
        </Button>
      </div>
    )
  }

  const handleAddComment = async () => {
    if (!newComment.trim()) return

    try {
      const newTimelineEntry = {
        id: `t${Date.now()}`,
        type: "comment",
        timestamp: new Date(),
        user: "current-user@municipal.gov", // Replace with actual user
        userRole: "staff",
        content: newComment,
      }

      const updatedIssueData = {
        timeline: [...(issue.timeline || []), newTimelineEntry],
        updatedAt: new Date(),
      }

      // 🔥 CALL THE API TO UPDATE THE DATABASE
      const response = await fetch(`/api/issues/${issueId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedIssueData)
      })

      if (!response.ok) {
        throw new Error('Failed to add comment')
      }

      const updatedIssue = await response.json()
      console.log('✅ Comment successfully added to database')

      // Update local state with server response
      setIssue(updatedIssue)
      setNewComment("")

    } catch (error) {
      console.error('❌ Failed to add comment:', error)
      alert('❌ Failed to add comment. Please try again.')
    }
  }

  const handleResolveIssue = async () => {
    if (!resolutionNotes.trim()) return

    try {
      // Upload resolution files to server
      let resolutionImageUrls: string[] = [];
      if (resolutionFiles.length > 0) {
        const uploadResult = await UploadService.uploadFiles(resolutionFiles);
        
        if (!uploadResult.success) {
          throw new Error(uploadResult.error || 'Failed to upload resolution files');
        }
        
        resolutionImageUrls = uploadResult.files.map(file => file.url);
      }

      const resolutionEntry = {
        id: `t${Date.now()}`,
        type: "resolution",
        timestamp: new Date(),
        user: "current-user@municipal.gov",
        userRole: "staff",
        content: `Issue resolved: ${resolutionNotes}${resolutionLocation ? ` (Resolved at: ${resolutionLocation.address || `${resolutionLocation.latitude}, ${resolutionLocation.longitude}`})` : ''}`,
        metadata: {
          oldValue: issue.status,
          newValue: "resolved",
          images: [...uploadedImages, ...resolutionImageUrls],
          location: resolutionLocation,
        },
      }

      const updatedIssueData = {
        status: "resolved",
        timeline: [...(issue.timeline || []), resolutionEntry],
        updatedAt: new Date(),
        resolutionDetails: {
          resolvedAt: new Date(),
          resolvedBy: "Current User - Staff Member", // Replace with actual user
          resolutionNotes,
          resolutionImages: [...uploadedImages, ...resolutionImageUrls],
          resolutionLocation: resolutionLocation,
        },
      }

      // 🔥 CALL THE API TO UPDATE THE DATABASE
      const response = await fetch(`/api/issues/${issueId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedIssueData)
      })

      if (!response.ok) {
        throw new Error('Failed to update issue')
      }

      const updatedIssue = await response.json()
      console.log('✅ Issue successfully resolved in database:', updatedIssue._id)

      // Update local state with server response
      setIssue(updatedIssue)
      setIsResolving(false)
      setResolutionNotes("")
      setUploadedImages([])
      setResolutionFiles([])
      setResolutionLocation(null)

      // Show success message
      alert('✅ Issue marked as resolved successfully!')

    } catch (error) {
      console.error('❌ Failed to resolve issue:', error)
      alert('❌ Failed to resolve issue. Please try again.')
    }
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Mock image upload - Replace with actual upload logic
    const files = event.target.files
    if (files) {
      const newImages = Array.from(files).map(
        (file) => `/placeholder.svg?height=300&width=400&query=${encodeURIComponent(file.name)}`,
      )
      setUploadedImages([...uploadedImages, ...newImages])
    }
  }

  const formatDateTime = (date: Date | string | undefined | null) => {
    // Handle null/undefined values
    if (!date) {
      return 'Date not available'
    }
    
    // Convert string dates to Date objects
    const dateObj = typeof date === 'string' ? new Date(date) : date
    
    // Check if the dateObj is valid and has getTime method
    if (!dateObj || typeof dateObj.getTime !== 'function' || isNaN(dateObj.getTime())) {
      return 'Invalid date'
    }
    
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dateObj)
  }

  const getTimelineIcon = (type: TimelineEntry["type"]) => {
    switch (type) {
      case "status_change":
        return <AlertTriangle className="h-4 w-4" />
      case "comment":
        return <MessageSquare className="h-4 w-4" />
      case "assignment":
        return <User className="h-4 w-4" />
      case "image_upload":
        return <Camera className="h-4 w-4" />
      case "resolution":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 pb-4 border-b">
        <Button variant="outline" onClick={() => router.push("/issues")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Issues
        </Button>
        <div className="flex items-center gap-3">
          <span className="text-2xl">{getCategoryIcon(issue.category)}</span>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{issue.title}</h1>
            <p className="text-muted-foreground">Issue #{issue._id}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Issue Details */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle>Issue Details</CardTitle>
                <div className="flex gap-2">
                  <Badge className={getPriorityColor(issue.priority)}>{issue.priority}</Badge>
                  <Badge className={getStatusColor(issue.status)}>{issue.status}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">{issue.description}</p>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      {typeof issue.location === 'string' 
                        ? issue.location 
                        : issue.location?.address || 'Location not specified'
                      }
                    </div>
                    {typeof issue.location === 'object' && issue.location?.lat && issue.location?.lng && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {issue.location.lat.toFixed(6)}, {issue.location.lng.toFixed(6)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Created {issue.createdAt ? formatDateTime(issue.createdAt) : 'Date not available'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>Reported by {issue.reportedBy}</span>
                </div>
                {issue.assignedTo && (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-4 w-4">
                      <AvatarFallback className="text-xs">{issue.assignedTo.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>Assigned to {issue.assignedTo}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          {issue.images && issue.images.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Issue Images
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {issue.images.map((image, index) => (
                    <img
                      key={index}
                      src={image || "/placeholder.svg"}
                      alt={`Issue image ${index + 1}`}
                      className="rounded-lg border w-full h-48 object-cover"
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Interactive Map */}
          <MapComponent
            location={issue.location}
            title="Issue Location"
            height="400px"
            showControls={true}
            showLocationInfo={true}
          />

          {/* Resolution Details */}
          {issue.resolutionDetails && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Resolution Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label className="text-sm font-medium">Resolved By</Label>
                    <p className="text-sm text-muted-foreground">{issue.resolutionDetails.resolvedBy}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Resolved At</Label>
                    <p className="text-sm text-muted-foreground">
                      {issue.resolutionDetails.resolvedAt ? formatDateTime(issue.resolutionDetails.resolvedAt) : 'Date not available'}
                    </p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Resolution Notes</Label>
                  <p className="text-sm text-muted-foreground mt-1">{issue.resolutionDetails.resolutionNotes}</p>
                </div>

                {issue.resolutionDetails.resolutionImages && (
                  <div>
                    <Label className="text-sm font-medium">Resolution Images</Label>
                    <div className="grid gap-4 md:grid-cols-2 mt-2">
                      {issue.resolutionDetails.resolutionImages.map((image, index) => (
                        <img
                          key={index}
                          src={image || "/placeholder.svg"}
                          alt={`Resolution image ${index + 1}`}
                          className="rounded-lg border w-full h-32 object-cover"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {issue.resolutionDetails.citizenFeedback && (
                  <div className="bg-green-50 p-4 rounded-lg">
                    <Label className="text-sm font-medium text-green-800">Citizen Feedback</Label>
                    <div className="flex items-center gap-1 mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < issue.resolutionDetails!.citizenFeedback!.rating
                              ? "text-yellow-400 fill-current"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                      <span className="text-sm text-green-700 ml-2">
                        {issue.resolutionDetails.citizenFeedback.rating}/5
                      </span>
                    </div>
                    <p className="text-sm text-green-700 mt-2">"{issue.resolutionDetails.citizenFeedback.comment}"</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Issue Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {issue.timeline && issue.timeline.length > 0 ? (
                  issue.timeline.map((entry, index) => (
                    <div key={entry.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                          {getTimelineIcon(entry.type)}
                        </div>
                        {index < (issue.timeline?.length || 0) - 1 && <div className="h-8 w-px bg-border mt-2" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs">
                            {entry.userRole}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{entry.timestamp ? formatDateTime(entry.timestamp) : 'Date not available'}</span>
                        </div>
                        <p className="text-sm">{entry.content}</p>
                        <p className="text-xs text-muted-foreground">{entry.user}</p>
                        {entry.metadata?.images && entry.metadata.images.length > 0 && (
                          <div className="grid gap-2 grid-cols-2 mt-2">
                            {entry.metadata.images.map((img, i) => (
                              <img
                                key={i}
                                src={img || "/placeholder.svg"}
                                alt={`Timeline image ${i + 1}`}
                                className="rounded border h-16 w-full object-cover"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  // Fallback for issues without timeline
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                        <Clock className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          citizen
                        </Badge>
                        <span className="text-xs text-muted-foreground">{issue.createdAt ? formatDateTime(issue.createdAt) : 'Date not available'}</span>
                      </div>
                      <p className="text-sm">Issue reported: {issue.title}</p>
                      <p className="text-xs text-muted-foreground">{issue.reportedBy}</p>
                      {issue.images && issue.images.length > 0 && (
                        <div className="grid gap-2 grid-cols-2 mt-2">
                          {issue.images.map((img, i) => (
                            <img
                              key={i}
                              src={img || "/placeholder.svg"}
                              alt={`Initial image ${i + 1}`}
                              className="rounded border h-16 w-full object-cover"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {issue.status !== "resolved" && issue.status !== "closed" && (
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add Comment */}
                <PermissionGate permission="issues.comment">
                  <div className="space-y-2">
                    <Label htmlFor="comment">Add Comment</Label>
                    <Textarea
                      id="comment"
                      placeholder="Add a comment or update..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                    />
                    <Button onClick={handleAddComment} className="w-full">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Add Comment
                    </Button>
                  </div>

                  <Separator />
                </PermissionGate>

                {/* Resolve Issue */}
                <PermissionGate permission="issues.resolve">
                  {!isResolving ? (
                    <Button onClick={() => setIsResolving(true)} className="w-full" variant="default">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark as Resolved
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="resolution">Resolution Notes</Label>
                        <Textarea
                          id="resolution"
                          placeholder="Describe how the issue was resolved..."
                          value={resolutionNotes}
                          onChange={(e) => setResolutionNotes(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Upload Resolution Images & Location</Label>
                        <LocationFileUpload
                          onFilesChange={setResolutionFiles}
                          onLocationChange={setResolutionLocation}
                          maxFiles={10}
                          maxSize={10 * 1024 * 1024}
                          accept={['image/*']}
                          autoGetLocation={true}
                          showLocationInput={true}
                          existingLocation={typeof issue.location === 'string' ? issue.location : issue.location?.address || ''}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button onClick={handleResolveIssue} className="flex-1">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Confirm Resolution
                        </Button>
                        <Button variant="outline" onClick={() => setIsResolving(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </PermissionGate>
                
                {/* Show message if no permissions */}
                {!can("issues.comment") && !can("issues.resolve") && (
                  <div className="text-center py-6 text-muted-foreground">
                    <p>You don't have permission to perform actions on this issue.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default function IssueDetailPage() {
  return (
    <ProtectedRoute requiredPermissions={["issues.view"]}>
      <DashboardLayout>
        <IssueDetailContent />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
