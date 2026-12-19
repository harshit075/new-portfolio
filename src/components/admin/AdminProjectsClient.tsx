"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { slugify } from "@/lib/utils";
import type { PublicProjectDTO } from "@/lib/content/service";

export function AdminProjectsClient({ initial }: { initial: PublicProjectDTO[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [stackRaw, setStackRaw] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug: slugify(title),
        summary,
        stack: stackRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        repoUrl,
        featured: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add project");
      return;
    }
    setItems((prev) => [...prev, data.item]);
    setTitle("");
    setSummary("");
    setStackRaw("");
    setRepoUrl("");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-lg border border-border bg-elevated p-4 grid grid-cols-1 md:grid-cols-2 gap-3"
      >
        <input
          type="text"
          required
          placeholder="Project title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-9 rounded border border-border bg-background px-3 text-sm"
        />
        <input
          type="url"
          placeholder="Repository URL"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          className="h-9 rounded border border-border bg-background px-3 text-sm"
        />
        <input
          type="text"
          required
          placeholder="Summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="md:col-span-2 h-9 rounded border border-border bg-background px-3 text-sm"
        />
        <input
          type="text"
          placeholder="Tech stack (comma-separated)"
          value={stackRaw}
          onChange={(e) => setStackRaw(e.target.value)}
          className="h-9 rounded border border-border bg-background px-3 text-sm"
        />
        <Button type="submit" size="sm">
          Add Project
        </Button>
      </form>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="rounded-lg border border-border bg-elevated divide-y divide-border">
        {items.map((p) => (
          <div key={p.id} className="px-4 py-3 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-sm">{p.title}</p>
              <p className="text-xs text-muted">{p.summary}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void handleDelete(p.id)}
              aria-label={`Delete ${p.title}`}
            >
              <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

