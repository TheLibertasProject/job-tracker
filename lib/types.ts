export type JobType = "Full-time" | "Part-time" | "Contract" | "Freelance" | "Internship" | "Other";

export type ApplicationStatus =
  | "Applied"
  | "Screening"
  | "Interview Scheduled"
  | "Interviewed"
  | "Offer Received"
  | "Offer Accepted"
  | "Offer Declined"
  | "Rejected"
  | "Withdrawn"
  | "Archived";

export type Priority = "Low" | "Medium" | "High";

export type JobSource =
  | "LinkedIn"
  | "Indeed"
  | "Upwork"
  | "Fiverr"
  | "Company Website"
  | "Referral"
  | "Other";

export type InterviewType =
  | "Phone Screen"
  | "Technical"
  | "Behavioral"
  | "System Design"
  | "Take-home"
  | "Panel"
  | "On-site"
  | "Final";

export interface RecruiterInfo {
  name: string;
  agency?: string;
  email?: string;
  phone?: string;
}

export interface FollowUp {
  id: string;
  date: string; // ISO string
  notes: string;
}

export interface Interview {
  id: string;
  round: number;
  type: InterviewType | string;
  date: string; // ISO string
  interviewers: string;
  notes: string;
}

export interface JobApplication {
  id: string;

  // Core Job Information
  jobTitle: string;
  companyName: string;
  companyWebsite?: string;
  location?: string;
  jobType?: JobType;
  salaryRange?: string;
  jobUrl: string;
  source?: JobSource | string;
  referralContact?: string;
  recruiter?: RecruiterInfo;

  // Application Details
  applicationDate: string; // ISO string
  applicationMethod?: string;
  resumeUsed?: string;
  coverLetter?: string;
  attachments?: string[];

  // Process & Status
  status: ApplicationStatus;
  statusDate?: string; // ISO string
  nextActionDate?: string; // ISO string
  followUpHistory: FollowUp[];
  interviewDetails: Interview[];

  // Additional Fields
  jobDescription?: string;
  keySkills: string[];
  notes?: string;
  tags: string[];
  priority: Priority;
  referenceNumber?: string;
  contactPerson?: string;
  outcomeReason?: string;

  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export type ApplicationFormData = Omit<JobApplication, "id" | "createdAt" | "updatedAt">;

export interface FilterState {
  search: string;
  status: ApplicationStatus | "All";
  jobType: JobType | "All";
  priority: Priority | "All";
  source: string;
  tags: string[];
  dateFrom?: string;
  dateTo?: string;
}

export type SortField = "applicationDate" | "companyName" | "jobTitle" | "status" | "priority" | "updatedAt";
export type SortDirection = "asc" | "desc";

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

export interface DashboardStats {
  total: number;
  active: number;
  interviews: number;
  offers: number;
  responseRate: number;
  thisMonth: number;
  interviewsThisMonth: number;
}
