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
import { useTranslation } from "@/lib/i18n-utils";

type IssueCategory = 'public_utilities' | 'roads' | 'waste' | 'safety' | 'other';
type IssuePriority = 'low' | 'medium' | 'high' | 'critical';

interface IssueFormData {
  title: string;
  description: string;
  category: IssueCategory;
  priority: IssuePriority;
  location: string;
}

interface IssuesListProps {
  locale: string;
}

export default function IssuesList({ locale }: IssuesListProps) {
  const { data: session, status } = useSession();
  const { can } = usePermissions();
  const { t } = useTranslation();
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
          title: t('common.error'),
          description: error instanceof Error ? error.message : t('issues.loadingIssues'),
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (status !== 'loading') {
      loadIssues();
    }
  }, [status]); // Remove 't' from dependencies to prevent infinite re-renders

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
          throw new Error(uploadResult.error || t('issues.uploadAttachment'));
        }
        
        uploadedFileUrls = uploadResult.files.map(file => file.url);
        
        toast({
          title: t('common.success'),
          description: t('issues.uploadAttachment'),
        });
      }
      
      const newIssue = await createIssue({
        ...formData,
        location: finalLocation,
        detectedLocation: detectedLocation,
        status: 'open',
        reportedBy: session?.user?.name || 'Anonymous',
        images: uploadedFileUrls,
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
        title: t('common.success'),
        description: t('issues.issueCreated'),
      });
    } catch (error) {
      console.error("Failed to create issue:", error);
      toast({
        variant: "destructive",
        title: t('common.error'),
        description: error instanceof Error ? error.message : t('issues.issueCreated'),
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

  const getStatusText = (status: string) => {
    switch (status) {
      case "open": return t('issues.open');
      case "in_progress": return t('issues.inProgress');
      case "resolved": return t('issues.resolved');
      case "closed": return t('issues.closed');
      default: return status;
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case "low": return t('issues.low');
      case "medium": return t('issues.medium');
      case "high": return t('issues.high');
      case "urgent": return t('issues.urgent');
      default: return priority;
    }
  };

  const getCategoryText = (category: string) => {
    switch (category) {
      case "public_utilities": return t('issues.waterSupply');
      case "roads": return t('issues.roadMaintenance');
      case "waste": return t('issues.wasteManagement');
      case "safety": return t('issues.streetLighting');
      case "other": return t('issues.other');
      default: return category;
    }
  };

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t('issues.title')}</h1>
            <p className="text-slate-600 mt-1">
              {t('issues.allIssues')} - {t('dashboard.municipalServices')}
            </p>
          </div>
          
          <div className="flex gap-3">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                placeholder={t('issues.searchIssues')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <PermissionGate permissions={["issues.create"]}>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    {t('issues.reportIssue')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{t('issues.reportIssue')}</DialogTitle>
                  </DialogHeader>
                  
                  <form onSubmit={handleCreateIssue} ref={formRef} className="space-y-4">
                    <div>
                      <Label htmlFor="title">{t('issues.issueTitle')}</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        required
                        placeholder={t('issues.issueTitle')}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="description">{t('issues.description')}</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        required
                        placeholder={t('issues.description')}
                        rows={4}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="category">{t('issues.category')}</Label>
                        <Select 
                          value={formData.category} 
                          onValueChange={(value: IssueCategory) => setFormData(prev => ({ ...prev, category: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="public_utilities">{t('issues.waterSupply')}</SelectItem>
                            <SelectItem value="roads">{t('issues.roadMaintenance')}</SelectItem>
                            <SelectItem value="waste">{t('issues.wasteManagement')}</SelectItem>
                            <SelectItem value="safety">{t('issues.streetLighting')}</SelectItem>
                            <SelectItem value="other">{t('issues.other')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="priority">{t('issues.priority')}</Label>
                        <Select 
                          value={formData.priority} 
                          onValueChange={(value: IssuePriority) => setFormData(prev => ({ ...prev, priority: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">{t('issues.low')}</SelectItem>
                            <SelectItem value="medium">{t('issues.medium')}</SelectItem>
                            <SelectItem value="high">{t('issues.high')}</SelectItem>
                            <SelectItem value="critical">{t('issues.urgent')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="location">{t('issues.location')}</Label>
                      <div className="flex gap-2">
                        <Input
                          id="location"
                          value={detectedLocation?.address || formData.location}
                          onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                          required
                          placeholder={t('issues.location')}
                          className={detectedLocation ? "bg-green-50 border-green-300" : ""}
                          readOnly={!!detectedLocation}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            if (navigator.geolocation) {
                              navigator.geolocation.getCurrentPosition(
                                (position) => {
                                  const { latitude, longitude } = position.coords;
                                  setDetectedLocation({
                                    latitude,
                                    longitude,
                                    address: `${t('issues.location')}: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
                                    accuracy: position.coords.accuracy || 0
                                  });
                                },
                                (error) => {
                                  toast({
                                    variant: "destructive",
                                    title: t('common.error'),
                                    description: t('issues.location')
                                  });
                                }
                              );
                            }
                          }}
                          title={t('issues.location')}
                        >
                          <MapPin className="h-4 w-4" />
                        </Button>
                      </div>
                      {detectedLocation && (
                        <p className="text-sm text-green-600 mt-1">
                          ✓ {t('issues.location')} 
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <Label>{t('issues.attachments')}</Label>
                      <LocationFileUpload
                        files={uploadedFiles}
                        onChange={setUploadedFiles}
                        maxFiles={5}
                        maxSize={10 * 1024 * 1024} // 10MB
                        accept="image/*,application/pdf"
                      />
                    </div>
                    
                    <div className="flex justify-end gap-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsDialogOpen(false)}
                        disabled={isSubmitting}
                      >
                        {t('common.cancel')}
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        {t('common.submit')}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </PermissionGate>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">{t('common.filter')}:</span>
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={t('issues.filterByStatus')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('issues.allIssues')}</SelectItem>
              <SelectItem value="open">{t('issues.open')}</SelectItem>
              <SelectItem value="in_progress">{t('issues.inProgress')}</SelectItem>
              <SelectItem value="resolved">{t('issues.resolved')}</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={t('issues.filterByPriority')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('issues.allIssues')}</SelectItem>
              <SelectItem value="low">{t('issues.low')}</SelectItem>
              <SelectItem value="medium">{t('issues.medium')}</SelectItem>
              <SelectItem value="high">{t('issues.high')}</SelectItem>
              <SelectItem value="critical">{t('issues.urgent')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Issues List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">{t('issues.loadingIssues')}</p>
            </div>
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-500 text-lg">{t('issues.noIssuesFound')}</p>
            <p className="text-slate-400 mt-2">
              {searchTerm || statusFilter !== "all" || priorityFilter !== "all" 
                ? t('issues.searchIssues')
                : t('issues.reportIssue')
              }
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredIssues.map((issue, index) => (
              <Card key={issue._id || issue.id || `issue-${index}`} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-lg text-slate-900 leading-tight">
                        <Link 
                          href={`/${locale}/issues/${issue._id || issue.id || 'new'}`}
                          className="hover:text-blue-600 transition-colors"
                        >
                          {issue.title}
                        </Link>
                      </CardTitle>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <Badge 
                          variant="outline" 
                          className={getStatusColor(issue.status)}
                        >
                          {getStatusText(issue.status)}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={getPriorityColor(issue.priority)}
                        >
                          {getPriorityText(issue.priority)}
                        </Badge>
                        <Badge variant="outline" className="text-slate-600">
                          {getCategoryText(issue.category)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <p className="text-slate-600 mb-3 line-clamp-2">
                    {issue.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    {issue.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate max-w-[200px]">
                          {typeof issue.location === 'string' ? issue.location : issue.location.address}
                        </span>
                      </div>
                    )}
                    <span>{t('issues.createdDate')}: {new Date(issue.createdAt).toLocaleDateString()}</span>
                    <span>{t('issues.assignedTo')}: {issue.reportedBy}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
