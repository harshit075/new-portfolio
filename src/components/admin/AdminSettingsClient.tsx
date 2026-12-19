"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ReplayIntroButton } from "@/components/experience/ReplayIntroButton";

interface SettingsData {
  siteName: string;
  tagline: string;
  description: string;
  authorName: string;
  currentlyExploring: string;
  contactEmail: string;
  githubUrl: string;
  linkedinUrl: string;
}

export function AdminSettingsClient({ initial }: { initial: SettingsData }) {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("Saving...");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setStatus(res.ok ? "Settings saved." : "Failed to save settings.");
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSave}
        className="rounded-lg border border-border bg-elevated p-6 space-y-4 max-w-2xl"
      >
        {(
          [
            ["siteName", "Publication Name"],
            ["tagline", "Tagline"],
            ["description", "Description"],
            ["authorName", "Author Name"],
            ["currentlyExploring", "Currently Exploring"],
            ["contactEmail", "Contact Email"],
            ["githubUrl", "GitHub URL"],
            ["linkedinUrl", "LinkedIn URL"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="space-y-1">
            <label htmlFor={`setting-${key}`} className="block text-sm font-medium">
              {label}
            </label>
            <input
              id={`setting-${key}`}
              type="text"
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              className="w-full h-9 rounded border border-border bg-background px-3 text-sm"
            />
          </div>
        ))}

        <div className="flex items-center gap-4 pt-2">
          <Button type="submit" size="sm">
            Save Settings
          </Button>
          {status && <span className="font-mono text-xs text-muted">{status}</span>}
        </div>
      </form>

      <div className="rounded-lg border border-border bg-surface p-6 max-w-2xl space-y-3">
        <h2 className="font-editorial text-xl font-semibold">Experience Controls</h2>
        <ReplayIntroButton />
      </div>
    </div>
  );
}

