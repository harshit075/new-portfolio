"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface MediaItem {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText: string | null;
}

export function AdminMediaClient({ initial }: { initial: MediaItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [altText, setAltText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altText", altText || file.name);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }
      setItems((prev) => [data.item, ...prev]);
      setAltText("");
      router.refresh();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-elevated p-4 flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Descriptive alt text"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          className="h-9 flex-1 min-w-[200px] rounded border border-border bg-background px-3 text-sm"
        />
        <label className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-xs font-medium text-white hover:bg-accent-hover cursor-pointer">
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{uploading ? "Uploading..." : "Upload Image (<=5MB)"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={handleUpload}
            className="sr-only"
          />
        </label>
      </div>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((m) => (
          <div
            key={m.id}
            className="rounded-lg border border-border bg-elevated p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1">
              <p className="font-mono text-xs truncate text-foreground">{m.filename}</p>
              <p className="font-mono text-[11px] text-muted">
                {m.mimeType} · {Math.round(m.sizeBytes / 1024)} KB
              </p>
              <p className="text-xs text-muted truncate">{m.url}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void handleDelete(m.id)}
              aria-label={`Delete ${m.filename}`}
              className="self-end"
            >
              <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

