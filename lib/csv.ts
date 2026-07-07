import { ApplicationFormData, JobApplication } from "./types";
import { ALL_STATUSES, ALL_PRIORITIES, ALL_JOB_TYPES } from "./utils";

const CSV_HEADERS = [
  "jobTitle",
  "companyName",
  "companyWebsite",
  "location",
  "jobType",
  "salaryRange",
  "jobUrl",
  "source",
  "referralContact",
  "recruiterName",
  "recruiterAgency",
  "recruiterEmail",
  "recruiterPhone",
  "applicationDate",
  "applicationMethod",
  "resumeUsed",
  "status",
  "statusDate",
  "nextActionDate",
  "priority",
  "keySkills",
  "tags",
  "notes",
  "contactPerson",
  "referenceNumber",
  "outcomeReason",
];

function escapeCsvValue(value: string | undefined | null): string {
  if (value === undefined || value === null) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToCSV(applications: JobApplication[]): void {
  const rows = [
    CSV_HEADERS.join(","),
    ...applications.map((app) =>
      [
        app.jobTitle,
        app.companyName,
        app.companyWebsite || "",
        app.location || "",
        app.jobType || "",
        app.salaryRange || "",
        app.jobUrl,
        app.source || "",
        app.referralContact || "",
        app.recruiter?.name || "",
        app.recruiter?.agency || "",
        app.recruiter?.email || "",
        app.recruiter?.phone || "",
        app.applicationDate ? app.applicationDate.split("T")[0] : "",
        app.applicationMethod || "",
        app.resumeUsed || "",
        app.status,
        app.statusDate ? app.statusDate.split("T")[0] : "",
        app.nextActionDate ? app.nextActionDate.split("T")[0] : "",
        app.priority,
        (app.keySkills || []).join(";"),
        (app.tags || []).join(";"),
        app.notes || "",
        app.contactPerson || "",
        app.referenceNumber || "",
        app.outcomeReason || "",
      ]
        .map(escapeCsvValue)
        .join(",")
    ),
  ];

  // BOM so Excel detects UTF-8
  const csvContent = "\uFEFF" + rows.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `job-applications-${new Date().toISOString().split("T")[0]}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function toISOOrUndefined(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function pickEnum<T extends string>(
  value: string | undefined,
  allowed: readonly T[]
): T | undefined {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

export function parseCSV(csvText: string): ApplicationFormData[] {
  const rows = parseCSVRows(csvText.replace(/^\uFEFF/, ""));
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim());
  const applications: ApplicationFormData[] = [];

  for (const values of rows.slice(1)) {
    if (values.every((v) => !v.trim())) continue;

    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx]?.trim() || "";
    });

    applications.push({
      jobTitle: row.jobTitle || "Unknown Position",
      companyName: row.companyName || "Unknown Company",
      companyWebsite: row.companyWebsite || undefined,
      location: row.location || undefined,
      jobType: pickEnum(row.jobType, ALL_JOB_TYPES),
      salaryRange: row.salaryRange || undefined,
      jobUrl: row.jobUrl || "",
      source: row.source || undefined,
      referralContact: row.referralContact || undefined,
      recruiter:
        row.recruiterName || row.recruiterAgency || row.recruiterEmail || row.recruiterPhone
          ? {
              name: row.recruiterName || "",
              agency: row.recruiterAgency || undefined,
              email: row.recruiterEmail || undefined,
              phone: row.recruiterPhone || undefined,
            }
          : undefined,
      applicationDate: toISOOrUndefined(row.applicationDate) ?? new Date().toISOString(),
      applicationMethod: row.applicationMethod || undefined,
      resumeUsed: row.resumeUsed || undefined,
      coverLetter: undefined,
      attachments: [],
      status: pickEnum(row.status, ALL_STATUSES) ?? "Applied",
      statusDate: toISOOrUndefined(row.statusDate),
      nextActionDate: toISOOrUndefined(row.nextActionDate),
      followUpHistory: [],
      interviewDetails: [],
      jobDescription: undefined,
      keySkills: row.keySkills ? row.keySkills.split(";").filter(Boolean) : [],
      notes: row.notes || undefined,
      tags: row.tags ? row.tags.split(";").filter(Boolean) : [],
      priority: pickEnum(row.priority, ALL_PRIORITIES) ?? "Medium",
      referenceNumber: row.referenceNumber || undefined,
      contactPerson: row.contactPerson || undefined,
      outcomeReason: row.outcomeReason || undefined,
    });
  }

  return applications;
}

// RFC 4180-style parser: quoted fields may contain commas, escaped quotes
// ("") and line breaks, so the text cannot simply be split on newlines.
function parseCSVRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}
