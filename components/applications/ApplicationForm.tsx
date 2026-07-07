"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { ApplicationFormData, JobApplication, FollowUp, Interview, RecruiterInfo } from "@/lib/types";
import { applicationSchema } from "@/lib/validations";
import { generateId, ALL_STATUSES, ALL_JOB_TYPES, ALL_PRIORITIES, ALL_SOURCES, ALL_INTERVIEW_TYPES, STATUS_CONFIG, toISODateString } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus,
  X,
  ArrowLeft,
  Save,
  Briefcase,
  FileText,
  Calendar,
  MessageSquare,
  Tag,
  Users,
} from "lucide-react";
import { toast } from "sonner";

// Keyed by issue path ("jobUrl", "recruiter.email", …)
type FieldErrors = Record<string, string | undefined>;

const EMPTY_RECRUITER: RecruiterInfo = { name: "", agency: "", email: "", phone: "" };

interface ApplicationFormProps {
  initialData?: JobApplication;
  mode: "create" | "edit";
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-destructive">{message}</p>;
}

function getDefaultForm(): ApplicationFormData {
  return {
    jobTitle: "",
    companyName: "",
    companyWebsite: "",
    location: "",
    jobType: "Full-time",
    salaryRange: "",
    jobUrl: "",
    source: "",
    referralContact: "",
    recruiter: EMPTY_RECRUITER,
    applicationDate: toISODateString(new Date()),
    applicationMethod: "",
    resumeUsed: "",
    coverLetter: "",
    attachments: [],
    status: "Applied",
    statusDate: "",
    nextActionDate: "",
    followUpHistory: [],
    interviewDetails: [],
    jobDescription: "",
    keySkills: [],
    notes: "",
    tags: [],
    priority: "Medium",
    referenceNumber: "",
    contactPerson: "",
    outcomeReason: "",
  };
}

export function ApplicationForm({ initialData, mode }: ApplicationFormProps) {
  const router = useRouter();
  const addApplication = useStore((s) => s.addApplication);
  const updateApplication = useStore((s) => s.updateApplication);

  const [form, setForm] = useState<ApplicationFormData>(
    initialData
      ? {
          ...initialData,
          recruiter: initialData.recruiter ?? EMPTY_RECRUITER,
          applicationDate: toISODateString(initialData.applicationDate),
          statusDate: initialData.statusDate ? toISODateString(initialData.statusDate) : "",
          nextActionDate: initialData.nextActionDate ? toISODateString(initialData.nextActionDate) : "",
        }
      : getDefaultForm()
  );

  const [tagInput, setTagInput] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const set = useCallback(<K extends keyof ApplicationFormData>(key: K, value: ApplicationFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }, []);

  const setRecruiter = useCallback((key: keyof RecruiterInfo, value: string) => {
    setForm((prev) => ({
      ...prev,
      recruiter: { ...(prev.recruiter ?? EMPTY_RECRUITER), [key]: value },
    }));
    const errorKey = `recruiter.${key}`;
    setErrors((prev) => (prev[errorKey] ? { ...prev, [errorKey]: undefined } : prev));
  }, []);

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !form.tags.includes(t)) {
      set("tags", [...form.tags, t]);
    }
    setTagInput("");
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !form.keySkills.includes(s)) {
      set("keySkills", [...form.keySkills, s]);
    }
    setSkillInput("");
  };

  const addFollowUp = () => {
    const fu: FollowUp = { id: generateId(), date: toISODateString(new Date()), notes: "" };
    set("followUpHistory", [...form.followUpHistory, fu]);
  };

  const updateFollowUp = (id: string, key: keyof FollowUp, value: string) => {
    set(
      "followUpHistory",
      form.followUpHistory.map((f) => (f.id === id ? { ...f, [key]: value } : f))
    );
  };

  const removeFollowUp = (id: string) => {
    set("followUpHistory", form.followUpHistory.filter((f) => f.id !== id));
  };

  const addInterview = () => {
    const round = form.interviewDetails.length + 1;
    const interview: Interview = {
      id: generateId(),
      round,
      type: "Phone Screen",
      date: toISODateString(new Date()),
      interviewers: "",
      notes: "",
    };
    set("interviewDetails", [...form.interviewDetails, interview]);
  };

  const updateInterview = (id: string, key: keyof Interview, value: string | number) => {
    set(
      "interviewDetails",
      form.interviewDetails.map((i) => (i.id === id ? { ...i, [key]: value } : i))
    );
  };

  const removeInterview = (id: string) => {
    set("interviewDetails", form.interviewDetails.filter((i) => i.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // An untouched recruiter block is stored as "no recruiter", not empty strings
    const recruiter = form.recruiter;
    const hasRecruiter = recruiter && Object.values(recruiter).some((v) => v?.trim());

    const data: ApplicationFormData = {
      ...form,
      recruiter: hasRecruiter ? recruiter : undefined,
      applicationDate: form.applicationDate
        ? new Date(form.applicationDate).toISOString()
        : new Date().toISOString(),
      statusDate: form.statusDate ? new Date(form.statusDate).toISOString() : undefined,
      nextActionDate: form.nextActionDate ? new Date(form.nextActionDate).toISOString() : undefined,
    };

    const result = applicationSchema.safeParse(data);
    if (!result.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join(".");
        fieldErrors[key] ??= issue.message;
      }
      setErrors(fieldErrors);
      toast.error(result.error.issues[0]?.message ?? "Please fix the highlighted fields");
      return;
    }
    setErrors({});

    setSaving(true);
    try {
      if (mode === "create") {
        const id = addApplication(data);
        toast.success("Application added!");
        router.push(`/applications/${id}`);
      } else if (initialData) {
        updateApplication(initialData.id, data);
        toast.success("Application updated!");
        router.push(`/applications/${initialData.id}`);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs defaultValue="basics" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 h-9">
          <TabsTrigger value="basics" className="text-xs gap-1.5">
            <Briefcase className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Basics</span>
          </TabsTrigger>
          <TabsTrigger value="details" className="text-xs gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Details</span>
          </TabsTrigger>
          <TabsTrigger value="interviews" className="text-xs gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Interviews</span>
          </TabsTrigger>
          <TabsTrigger value="notes" className="text-xs gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Notes</span>
          </TabsTrigger>
        </TabsList>

        {/* ── TAB 1: Basics ── */}
        <TabsContent value="basics" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Job Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="jobTitle" className="text-xs font-medium">
                    Job Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="jobTitle"
                    value={form.jobTitle}
                    onChange={(e) => set("jobTitle", e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    aria-invalid={!!errors.jobTitle}
                    required
                  />
                  <FieldError message={errors.jobTitle} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyName" className="text-xs font-medium">
                    Company Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="companyName"
                    value={form.companyName}
                    onChange={(e) => set("companyName", e.target.value)}
                    placeholder="e.g. Stripe, Vercel"
                    aria-invalid={!!errors.companyName}
                    required
                  />
                  <FieldError message={errors.companyName} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyWebsite" className="text-xs font-medium">Company Website</Label>
                  <Input
                    id="companyWebsite"
                    type="url"
                    value={form.companyWebsite || ""}
                    onChange={(e) => set("companyWebsite", e.target.value)}
                    placeholder="https://company.com"
                    aria-invalid={!!errors.companyWebsite}
                  />
                  <FieldError message={errors.companyWebsite} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="location" className="text-xs font-medium">Location</Label>
                  <Input
                    id="location"
                    value={form.location || ""}
                    onChange={(e) => set("location", e.target.value)}
                    placeholder="Remote, New York NY, etc."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Job Type</Label>
                  <Select
                    value={form.jobType || "Full-time"}
                    onValueChange={(v) => { if (v) set("jobType", v as ApplicationFormData["jobType"]); }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_JOB_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="salaryRange" className="text-xs font-medium">Salary Range</Label>
                  <Input
                    id="salaryRange"
                    value={form.salaryRange || ""}
                    onChange={(e) => set("salaryRange", e.target.value)}
                    placeholder="e.g. $120k–$160k or $80/hr"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="jobUrl" className="text-xs font-medium">
                    Job URL <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="jobUrl"
                    type="url"
                    value={form.jobUrl}
                    onChange={(e) => set("jobUrl", e.target.value)}
                    placeholder="https://company.com/jobs/123"
                    aria-invalid={!!errors.jobUrl}
                    required
                  />
                  <FieldError message={errors.jobUrl} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Application Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(v) => { if (v) set("status", v as ApplicationFormData["status"]); }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>{STATUS_CONFIG[s].label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Priority</Label>
                  <Select
                    value={form.priority}
                    onValueChange={(v) => { if (v) set("priority", v as ApplicationFormData["priority"]); }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="applicationDate" className="text-xs font-medium">Application Date</Label>
                  <Input
                    id="applicationDate"
                    type="date"
                    value={form.applicationDate}
                    onChange={(e) => set("applicationDate", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="nextActionDate" className="text-xs font-medium">Next Action Date</Label>
                  <Input
                    id="nextActionDate"
                    type="date"
                    value={form.nextActionDate || ""}
                    onChange={(e) => set("nextActionDate", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Source</Label>
                  <Select
                    value={form.source || ""}
                    onValueChange={(v) => { if (v) set("source", v); }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Where did you find it?" />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_SOURCES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="referralContact" className="text-xs font-medium">Referral Contact</Label>
                  <Input
                    id="referralContact"
                    value={form.referralContact || ""}
                    onChange={(e) => set("referralContact", e.target.value)}
                    placeholder="Name of person who referred you"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Skills & Tags */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Tag className="h-4 w-4" /> Skills & Tags
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Key Skills</Label>
                <div className="flex gap-2">
                  <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
                    placeholder="Add skill (Enter to add)"
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addSkill}>
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
                {form.keySkills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {form.keySkills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="gap-1 pl-2 pr-1">
                        {skill}
                        <button type="button" onClick={() => set("keySkills", form.keySkills.filter((s) => s !== skill))}>
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium">Tags</Label>
                <div className="flex gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                    placeholder="Add tag (Enter to add)"
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addTag}>
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
                {form.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {form.tags.map((tag) => (
                      <Badge key={tag} className="gap-1 pl-2 pr-1">
                        {tag}
                        <button type="button" onClick={() => set("tags", form.tags.filter((t) => t !== tag))}>
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── TAB 2: Details ── */}
        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Application Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="applicationMethod" className="text-xs font-medium">Application Method</Label>
                  <Input
                    id="applicationMethod"
                    value={form.applicationMethod || ""}
                    onChange={(e) => set("applicationMethod", e.target.value)}
                    placeholder="e.g. Online Portal, Email"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="resumeUsed" className="text-xs font-medium">Resume Version</Label>
                  <Input
                    id="resumeUsed"
                    value={form.resumeUsed || ""}
                    onChange={(e) => set("resumeUsed", e.target.value)}
                    placeholder="e.g. Resume-v3-Tech.pdf"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contactPerson" className="text-xs font-medium">Contact Person</Label>
                  <Input
                    id="contactPerson"
                    value={form.contactPerson || ""}
                    onChange={(e) => set("contactPerson", e.target.value)}
                    placeholder="Hiring manager name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="referenceNumber" className="text-xs font-medium">Reference Number</Label>
                  <Input
                    id="referenceNumber"
                    value={form.referenceNumber || ""}
                    onChange={(e) => set("referenceNumber", e.target.value)}
                    placeholder="Job ID / Reference"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="coverLetter" className="text-xs font-medium">Cover Letter</Label>
                <Textarea
                  id="coverLetter"
                  value={form.coverLetter || ""}
                  onChange={(e) => set("coverLetter", e.target.value)}
                  placeholder="Paste your cover letter here..."
                  rows={6}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="jobDescription" className="text-xs font-medium">Job Description</Label>
                <Textarea
                  id="jobDescription"
                  value={form.jobDescription || ""}
                  onChange={(e) => set("jobDescription", e.target.value)}
                  placeholder="Paste the full job description here for reference..."
                  rows={8}
                />
              </div>

              {(form.status === "Rejected" || form.status === "Offer Declined" || form.status === "Withdrawn") && (
                <div className="space-y-1.5">
                  <Label htmlFor="outcomeReason" className="text-xs font-medium">Outcome Reason</Label>
                  <Textarea
                    id="outcomeReason"
                    value={form.outcomeReason || ""}
                    onChange={(e) => set("outcomeReason", e.target.value)}
                    placeholder="Why was this application not successful?"
                    rows={3}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="h-4 w-4" /> Recruiter / Agency
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="recruiterName" className="text-xs font-medium">Recruiter Name</Label>
                  <Input
                    id="recruiterName"
                    value={form.recruiter?.name || ""}
                    onChange={(e) => setRecruiter("name", e.target.value)}
                    placeholder="e.g. Sarah Chen"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="recruiterAgency" className="text-xs font-medium">Agency / Team</Label>
                  <Input
                    id="recruiterAgency"
                    value={form.recruiter?.agency || ""}
                    onChange={(e) => setRecruiter("agency", e.target.value)}
                    placeholder="e.g. TalentWorks, internal recruiting"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="recruiterEmail" className="text-xs font-medium">Email</Label>
                  <Input
                    id="recruiterEmail"
                    type="email"
                    value={form.recruiter?.email || ""}
                    onChange={(e) => setRecruiter("email", e.target.value)}
                    placeholder="recruiter@agency.com"
                    aria-invalid={!!errors["recruiter.email"]}
                  />
                  <FieldError message={errors["recruiter.email"]} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="recruiterPhone" className="text-xs font-medium">Phone</Label>
                  <Input
                    id="recruiterPhone"
                    type="tel"
                    value={form.recruiter?.phone || ""}
                    onChange={(e) => setRecruiter("phone", e.target.value)}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── TAB 3: Interviews ── */}
        <TabsContent value="interviews" className="space-y-4">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Interview Rounds</CardTitle>
              <Button type="button" variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={addInterview}>
                <Plus className="h-3.5 w-3.5" /> Add Round
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {form.interviewDetails.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center">
                  <Calendar className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No interviews yet</p>
                  <Button type="button" variant="ghost" size="sm" className="mt-2 text-xs" onClick={addInterview}>
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add first round
                  </Button>
                </div>
              ) : (
                form.interviewDetails.map((interview) => (
                  <div key={interview.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold">Round {interview.round}</p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => removeInterview(interview.id)}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Type</Label>
                        <Select
                          value={interview.type}
                          onValueChange={(v) => { if (v) updateInterview(interview.id, "type", v); }}
                        >
                          <SelectTrigger className="h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ALL_INTERVIEW_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Date</Label>
                        <Input
                          type="date"
                          className="h-8"
                          value={interview.date ? toISODateString(interview.date) : ""}
                          onChange={(e) => updateInterview(interview.id, "date", e.target.value ? new Date(e.target.value).toISOString() : "")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Interviewers</Label>
                        <Input
                          className="h-8"
                          value={interview.interviewers}
                          onChange={(e) => updateInterview(interview.id, "interviewers", e.target.value)}
                          placeholder="Name, role"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Notes</Label>
                      <Textarea
                        value={interview.notes}
                        onChange={(e) => updateInterview(interview.id, "notes", e.target.value)}
                        placeholder="How did it go? Topics covered?"
                        rows={3}
                      />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Follow-up History</CardTitle>
              <Button type="button" variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={addFollowUp}>
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {form.followUpHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No follow-ups recorded</p>
              ) : (
                form.followUpHistory.map((fu) => (
                  <div key={fu.id} className="flex gap-3 items-start">
                    <Input
                      type="date"
                      className="h-8 w-36 shrink-0 text-xs"
                      value={toISODateString(fu.date)}
                      onChange={(e) => updateFollowUp(fu.id, "date", e.target.value ? new Date(e.target.value).toISOString() : "")}
                    />
                    <Input
                      className="flex-1 h-8 text-xs"
                      value={fu.notes}
                      onChange={(e) => updateFollowUp(fu.id, "notes", e.target.value)}
                      placeholder="What happened?"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => removeFollowUp(fu.id)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── TAB 4: Notes ── */}
        <TabsContent value="notes" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Personal Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={form.notes || ""}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="Any notes, impressions, things to remember about this opportunity..."
                rows={10}
                className="resize-none"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="ghost" onClick={() => router.back()} className="gap-1.5">
          <ArrowLeft className="h-4 w-4" />
          Cancel
        </Button>
        <Button type="submit" disabled={saving} className="gap-1.5">
          <Save className="h-4 w-4" />
          {saving ? "Saving…" : mode === "create" ? "Add Application" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
