import { z } from "zod";

export const followUpSchema = z.object({
  id: z.string(),
  date: z.string(),
  notes: z.string().min(1, "Notes are required"),
});

export const interviewSchema = z.object({
  id: z.string(),
  round: z.number().min(1),
  type: z.string().min(1, "Interview type is required"),
  date: z.string(),
  interviewers: z.string(),
  notes: z.string(),
});

export const recruiterSchema = z.object({
  name: z.string().max(200),
  agency: z.string().max(200).optional().or(z.literal("")),
  email: z.email("Recruiter email must be a valid email").optional().or(z.literal("")),
  phone: z.string().max(50).optional().or(z.literal("")),
});

export const applicationSchema = z.object({
  jobTitle: z.string().min(1, "Job title is required").max(200),
  companyName: z.string().min(1, "Company name is required").max(200),
  companyWebsite: z.url("Must be a valid URL").optional().or(z.literal("")),
  location: z.string().max(200).optional().or(z.literal("")),
  jobType: z.enum(["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Other"]).optional(),
  salaryRange: z.string().max(100).optional().or(z.literal("")),
  jobUrl: z.url("Job URL must be a valid URL"),
  source: z.string().optional().or(z.literal("")),
  referralContact: z.string().optional().or(z.literal("")),
  recruiter: recruiterSchema.optional(),

  applicationDate: z.string().min(1, "Application date is required"),
  applicationMethod: z.string().optional().or(z.literal("")),
  resumeUsed: z.string().optional().or(z.literal("")),
  coverLetter: z.string().optional().or(z.literal("")),
  attachments: z.array(z.string()).optional(),

  status: z.enum([
    "Applied",
    "Screening",
    "Interview Scheduled",
    "Interviewed",
    "Offer Received",
    "Offer Accepted",
    "Offer Declined",
    "Rejected",
    "Withdrawn",
    "Archived",
  ]),
  statusDate: z.string().optional().or(z.literal("")),
  nextActionDate: z.string().optional().or(z.literal("")),
  followUpHistory: z.array(followUpSchema),
  interviewDetails: z.array(interviewSchema),

  jobDescription: z.string().optional().or(z.literal("")),
  keySkills: z.array(z.string()),
  notes: z.string().optional().or(z.literal("")),
  tags: z.array(z.string()),
  priority: z.enum(["Low", "Medium", "High"]),
  referenceNumber: z.string().optional().or(z.literal("")),
  contactPerson: z.string().optional().or(z.literal("")),
  outcomeReason: z.string().optional().or(z.literal("")),
});

export type ApplicationFormValues = z.infer<typeof applicationSchema>;
