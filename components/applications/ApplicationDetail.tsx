"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { JobApplication, ApplicationStatus } from "@/lib/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  ExternalLink,
  MapPin,
  DollarSign,
  Calendar,
  Clock,
  User,
  Globe,
  Link2,
  Tag,
  MessageSquare,
  Activity,
  Briefcase,
  FileText,
  Copy,
  Users,
  Building2,
  Mail,
  Phone,
} from "lucide-react";
import { CompanyAvatar } from "@/components/shared/CompanyAvatar";
import { formatDate, formatRelativeDate, ALL_STATUSES, STATUS_CONFIG } from "@/lib/utils";
import { toast } from "sonner";

interface ApplicationDetailProps {
  application: JobApplication;
}

function InfoRow({ label, value, icon: Icon }: { label: string; value?: string | null; icon?: React.ElementType }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2.5">
      {Icon && <Icon className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />}
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
        <p className="text-sm font-medium break-words">{value}</p>
      </div>
    </div>
  );
}

export function ApplicationDetail({ application: app }: ApplicationDetailProps) {
  const router = useRouter();
  const updateApplication = useStore((s) => s.updateApplication);
  const deleteApplication = useStore((s) => s.deleteApplication);
  const duplicateApplication = useStore((s) => s.duplicateApplication);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleStatusChange = (status: ApplicationStatus | null) => {
    if (!status) return;
    updateApplication(app.id, { status, statusDate: new Date().toISOString() });
    toast.success(`Status updated to ${status}`);
  };

  const handleDelete = () => {
    deleteApplication(app.id);
    toast.success("Application deleted");
    router.push("/applications");
  };

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/applications" />}
          nativeButton={false}
          className="w-fit gap-1.5 -ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3">
            <CompanyAvatar name={app.companyName} className="h-12 w-12 rounded-xl text-lg" />
            <div className="min-w-0">
              <h1 className="text-xl font-bold truncate">{app.jobTitle}</h1>
              <div className="flex items-center gap-2 flex-wrap mt-0.5">
                <span className="text-sm text-muted-foreground">{app.companyName}</span>
                {app.location && (
                  <>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />{app.location}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap sm:shrink-0">
          <Select value={app.status} onValueChange={handleStatusChange}>
            <SelectTrigger className="h-8 w-auto min-w-[150px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ALL_STATUSES.map((s) => (
                <SelectItem key={s} value={s} className="text-xs">{STATUS_CONFIG[s].label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            render={<Link href={`/applications/${app.id}/edit`} />}
            nativeButton={false}
            className="h-8 gap-1.5"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => {
            duplicateApplication(app.id);
            toast.success("Duplicated");
          }}>
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <AlertDialogTrigger
              render={
                <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              }
            />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete application?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the application for <strong>{app.jobTitle}</strong> at <strong>{app.companyName}</strong>. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Status strip */}
      <div className="flex items-center gap-3 flex-wrap">
        <StatusBadge status={app.status} />
        <PriorityBadge priority={app.priority} />
        {app.jobType && <Badge variant="outline" className="text-xs">{app.jobType}</Badge>}
        {app.source && <Badge variant="outline" className="text-xs">{app.source}</Badge>}
        {app.jobUrl && (
          <a
            href={app.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <ExternalLink className="h-3 w-3" /> View Job Posting
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left col - main info */}
        <div className="lg:col-span-2 space-y-4">
          {/* Key details */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" /> Job Details
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              <InfoRow label="Job Title" value={app.jobTitle} />
              <InfoRow label="Company" value={app.companyName} icon={Briefcase} />
              {app.companyWebsite && (
                <div className="flex items-start gap-3 py-2.5">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Company Website</p>
                    <a href={app.companyWebsite} target="_blank" rel="noopener noreferrer"
                      className="text-sm font-medium text-primary hover:underline">
                      {app.companyWebsite}
                    </a>
                  </div>
                </div>
              )}
              <InfoRow label="Location" value={app.location} icon={MapPin} />
              <InfoRow label="Salary Range" value={app.salaryRange} icon={DollarSign} />
              <InfoRow label="Contact Person" value={app.contactPerson} icon={User} />
              <InfoRow label="Reference Number" value={app.referenceNumber} icon={Link2} />
              <InfoRow label="Application Method" value={app.applicationMethod} />
              <InfoRow label="Resume Used" value={app.resumeUsed} icon={FileText} />
            </CardContent>
          </Card>

          {/* Interviews */}
          {app.interviewDetails.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" /> Interview Rounds
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {app.interviewDetails.map((interview) => (
                  <div key={interview.id} className="rounded-lg border p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">Round {interview.round}</Badge>
                        <Badge className="text-xs">{interview.type}</Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatDate(interview.date)}</span>
                    </div>
                    {interview.interviewers && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <User className="h-3 w-3" /> {interview.interviewers}
                      </p>
                    )}
                    {interview.notes && (
                      <p className="text-sm text-foreground leading-relaxed">{interview.notes}</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Cover Letter */}
          {app.coverLetter && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" /> Cover Letter
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap text-muted-foreground leading-relaxed">
                  {app.coverLetter}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Job Description */}
          {app.jobDescription && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" /> Job Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap text-muted-foreground leading-relaxed">
                  {app.jobDescription}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          {app.notes && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" /> Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap text-muted-foreground leading-relaxed">
                  {app.notes}
                </p>
              </CardContent>
            </Card>
          )}

          {app.outcomeReason && (
            <Card className="border-destructive/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-destructive">Outcome Reason</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{app.outcomeReason}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right col - sidebar */}
        <div className="space-y-4">
          {/* Timeline */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Applied</span>
                <span className="font-medium">{formatDate(app.applicationDate)}</span>
              </div>
              {app.statusDate && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Status updated</span>
                  <span className="font-medium">{formatDate(app.statusDate)}</span>
                </div>
              )}
              {app.nextActionDate && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Next action</span>
                  <span className="font-medium text-primary">{formatDate(app.nextActionDate)}</span>
                </div>
              )}
              <Separator />
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Created</span>
                <span className="text-muted-foreground">{formatRelativeDate(app.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Last updated</span>
                <span className="text-muted-foreground">{formatRelativeDate(app.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Recruiter / Agency */}
          {app.recruiter && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" /> Recruiter
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {app.recruiter.name && (
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">{app.recruiter.name}</span>
                  </div>
                )}
                {app.recruiter.agency && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{app.recruiter.agency}</span>
                  </div>
                )}
                {app.recruiter.email && (
                  <a
                    href={`mailto:${app.recruiter.email}`}
                    className="flex items-center gap-2 text-xs text-primary hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{app.recruiter.email}</span>
                  </a>
                )}
                {app.recruiter.phone && (
                  <a
                    href={`tel:${app.recruiter.phone}`}
                    className="flex items-center gap-2 text-xs text-primary hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{app.recruiter.phone}</span>
                  </a>
                )}
              </CardContent>
            </Card>
          )}

          {/* Follow-ups */}
          {app.followUpHistory.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" /> Follow-ups
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[...app.followUpHistory]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((fu) => (
                    <div key={fu.id} className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">{formatDate(fu.date)}</p>
                      <p className="text-sm">{fu.notes}</p>
                    </div>
                  ))}
              </CardContent>
            </Card>
          )}

          {/* Skills */}
          {app.keySkills.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Tag className="h-4 w-4 text-primary" /> Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {app.keySkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          {app.tags.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {app.tags.map((tag) => (
                    <Badge key={tag} className="text-xs">{tag}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
