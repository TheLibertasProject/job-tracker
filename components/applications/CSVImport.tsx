"use client";

import { useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { parseCSV } from "@/lib/csv";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { toast } from "sonner";

export function CSVImport() {
  const inputRef = useRef<HTMLInputElement>(null);
  const importApplications = useStore((s) => s.importApplications);
  const [loading, setLoading] = useState(false);

  const handleFile = (file: File) => {
    if (!file.name.endsWith(".csv")) {
      toast.error("Please upload a CSV file");
      return;
    }
    setLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const apps = parseCSV(text);
        if (apps.length === 0) {
          toast.error("No valid applications found in CSV");
        } else {
          importApplications(apps);
          toast.success(`Imported ${apps.length} application${apps.length !== 1 ? "s" : ""}`);
        }
      } catch {
        toast.error("Failed to parse CSV. Check the format.");
      } finally {
        setLoading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="sr-only"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <Button
        variant="outline"
        size="sm"
        className="h-8 gap-1.5 text-xs"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="h-3.5 w-3.5" />
        Import CSV
      </Button>
    </>
  );
}
