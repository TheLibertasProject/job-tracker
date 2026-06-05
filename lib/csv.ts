import { JobApplication } from "./types";
import { generateId } from "./utils";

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
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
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

  const csvContent = rows.join("\n");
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

export function parseCSV(csvText: string): Omit<JobApplication, "id" | "createdAt" | "updatedAt">[] {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const applications: Omit<JobApplication, "id" | "createdAt" | "updatedAt">[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === 0 || values.every((v) => !v)) continue;

    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h.trim()] = values[idx]?.trim() || "";
    });

    const now = new Date().toISOString();
    applications.push({
      jobTitle: row.jobTitle || "Unknown Position",
      companyName: row.companyName || "Unknown Company",
      companyWebsite: row.companyWebsite || undefined,
      location: row.location || undefined,
      jobType: (row.jobType as JobApplication["jobType"]) || undefined,
      salaryRange: row.salaryRange || undefined,
      jobUrl: row.jobUrl || "https://example.com",
      source: row.source || undefined,
      referralContact: row.referralContact || undefined,
      applicationDate: row.applicationDate
        ? new Date(row.applicationDate).toISOString()
        : now,
      applicationMethod: row.applicationMethod || undefined,
      resumeUsed: row.resumeUsed || undefined,
      coverLetter: undefined,
      attachments: [],
      status: (row.status as JobApplication["status"]) || "Applied",
      statusDate: row.statusDate ? new Date(row.statusDate).toISOString() : undefined,
      nextActionDate: row.nextActionDate
        ? new Date(row.nextActionDate).toISOString()
        : undefined,
      followUpHistory: [],
      interviewDetails: [],
      jobDescription: undefined,
      keySkills: row.keySkills ? row.keySkills.split(";").filter(Boolean) : [],
      notes: row.notes || undefined,
      tags: row.tags ? row.tags.split(";").filter(Boolean) : [],
      priority: (row.priority as JobApplication["priority"]) || "Medium",
      referenceNumber: row.referenceNumber || undefined,
      contactPerson: row.contactPerson || undefined,
      outcomeReason: row.outcomeReason || undefined,
    });
  }

  return applications;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}
