'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { Search, MapPin, Plus, Loader2, Filter } from "lucide-react";
import Link from 'next/link';
import { fetchIssues, createIssue } from "@/lib/api/issues";
import type { Issue } from "@/lib/mock-data";
import { LocationFileUpload, type FileWithLocation } from "@/components/ui/location-file-upload";
import type { LocationData } from "@/hooks/use-location";
import { usePermissions, PermissionGate } from "@/hooks/use-permissions";
import { UploadService, type UploadedFile } from "@/lib/upload-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

type IssueCategory = 'public_utilities' | 'roads' | 'waste' | 'safety' | 'other';
type IssuePriority = 'low' | 'medium' | 'high' | 'critical';

interface IssueFormData {
  title: string;
  description: string;
  category: IssueCategory;
  priority: IssuePriority;
  location: string;
}

export default function IssuesList() {
  const { data: session, status } = useSession();
  const { can } = usePermissions();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [filteredIssues, setFilteredIssues] = useState<Issue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<IssueFormData>({
    title: '',
    description: '',
    category: 'public_utilities',
    priority: 'medium',
    location: '',
  });
  const [uploadedFiles, setUploadedFiles] = useState<FileWithLocation[]>([]);
  const [detectedLocation, setDetectedLocation] = useState<LocationData | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const loadIssues = async () => {
      try {
        setIsLoading(true);
        const data = await fetchIssues();
        setIssues(data);
        setFilteredIssues(data);
      } catch (error) {
        console.error("Failed to fetch issues:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to load issues",
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (status !== 'loading') {
      loadIssues();
    }
  }, [status]);

  useEffect(() => {
    let filtered = [...issues];
    
    if (searchTerm) {
      filtered = filtered.filter(issue => 
        issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(issue => issue.status === statusFilter);
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter(issue => issue.priority === priorityFilter);
    }

    setFilteredIssues(filtered);
  }, [issues, searchTerm, statusFilter, priorityFilter]);

  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      
      // Use detected location if available, otherwise use manual input
      const finalLocation = detectedLocation?.address || formData.location;
      
      // Upload files to server first
      let uploadedFileUrls: string[] = [];
      if (uploadedFiles.length > 0) {
        const uploadResult = await UploadService.uploadFiles(uploadedFiles);
        
        if (!uploadResult.success) {
          throw new Error(uploadResult.error || 'Failed to upload files');
        }
        
        uploadedFileUrls = uploadResult.files.map(file => file.url);
        
        toast({
          title: "Files Uploaded",
          description: `Successfully uploaded ${uploadResult.files.length} file(s)`,
        });
      }
      
      const newIssue = await createIssue({
        ...formData,
        location: finalLocation,
        detectedLocation: detectedLocation, // Send the full location data with coordinates
        status: 'open',
        reportedBy: session?.user?.name || 'Anonymous',
        images: uploadedFileUrls, // Use actual uploaded file URLs
        files: uploadedFiles.map(file => ({
          name: file.name,
          size: file.size,
          type: file.type,
          location: file.location,
        })),
      });
      
      setIssues(prev => [newIssue, ...prev]);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        category: 'public_utilities',
        priority: 'medium',
        location: '',
      });
      setUploadedFiles([]);
      setDetectedLocation(null);
      setIsDialogOpen(false);
      
      toast({
        title: "Success",
        description: `Issue created successfully!${detectedLocation ? ' Location automatically detected.' : ''}`,
      });
    } catch (error) {
      console.error("Failed to create issue:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create issue",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open": return "bg-red-100 text-red-800 border-red-200";
      case "in_progress": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "resolved": return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800 border-red-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low": return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading session...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    // Don't redirect here to prevent loop, just show a message
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-muted-foreground">Please sign in to view issues</p>
          <Button onClick={() => router.push('/')} className="mt-4">
            Go to Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Issues</h1>
          <p className="text-muted-foreground">Manage and track reported issues</p>
        </div>
        <PermissionGate permission="issues.create">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Issue
              </Button>
            </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-hidden flex flex-col">
            <DialogHeader className="flex-shrink-0">
              <DialogTitle>Report New Issue</DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto px-1">
              <form ref={formRef} onSubmit={handleCreateIssue} className="space-y-4 pb-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value: IssueCategory) => setFormData({...formData, category: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public_utilities">Public Utilities</SelectItem>
                      <SelectItem value="roads">Roads</SelectItem>
                      <SelectItem value="waste">Waste Management</SelectItem>
                      <SelectItem value="safety">Public Safety</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value: IssuePriority) => setFormData({...formData, priority: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Attachments & Location</Label>
                <LocationFileUpload
                  onFilesChange={setUploadedFiles}
                  onLocationChange={setDetectedLocation}
                  maxFiles={5}
                  maxSize={10 * 1024 * 1024}
                  accept={['image/*', '.pdf', '.doc', '.docx']}
                  autoGetLocation={true}
                  showLocationInput={true}
                  existingLocation={formData.location}
                />
              </div>
              
              {!detectedLocation && (
                <div className="space-y-2">
                  <Label htmlFor="manual-location">Manual Location (if location detection failed)</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="manual-location"
                      placeholder="Enter location manually"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="pl-10"
                    />
                  </div>
                </div>
              )}
              </form>
            </div>
            <div className="flex-shrink-0 border-t pt-4">
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button 
                  type="button" 
                  disabled={isSubmitting}
                  onClick={() => formRef.current?.requestSubmit()}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Issue'
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        </PermissionGate>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle>All Issues</CardTitle>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search issues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full md:w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No issues found. Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredIssues.map((issue) => (
                <Card key={issue._id || issue.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Link
                            href={`/issues/${issue._id || issue.id}`}
                            className="text-lg font-semibold hover:underline"
                          >
                            {issue.title}
                          </Link>
                          <Badge className={getStatusColor(issue.status)}>
                            {issue.status.replace('_', ' ')}
                          </Badge>
                          <Badge variant="outline" className="capitalize">
                            {issue.category}
                          </Badge>
                          <Badge variant="outline" className={getPriorityColor(issue.priority)}>
                            {issue.priority} priority
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mb-3">{issue.description}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{typeof issue.location === 'string' ? issue.location : issue.location.address}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>Reported by: {issue.reportedBy || 'Anonymous'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>
                              {new Date(issue.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <Link href={`/issues/${issue._id || issue.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </DashboardLayout>
  );
}