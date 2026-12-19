"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { slugify } from "@/lib/utils";

interface Item {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
}

export function TaxonomyManager({
  endpoint,
  title,
  hasDescription = false,
  initial,
}: {
  endpoint: "/api/admin/categories" | "/api/admin/tags";
  title: string;
  hasDescription?: boolean;
  initial: Item[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug: slug || slugify(name),
        ...(hasDescription ? { description } : {}),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create");
      return;
    }
    setItems((prev) => [...prev, data.item]);
    setName("");
    setSlug("");
    setDescription("");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    setError(null);
    const res = await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-lg border border-border bg-elevated p-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <input
          type="text"
          required
          placeholder={`${title} name`}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSlug(slugify(e.target.value));
          }}
          className="h-9 rounded border border-border bg-background px-3 text-sm"
        />
        <input
          type="text"
          required
          placeholder="slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="h-9 rounded border border-border bg-background px-3 text-sm font-mono"
        />
        <Button type="submit" size="sm">
          Add {title}
        </Button>
        {hasDescription && (
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="sm:col-span-3 h-9 rounded border border-border bg-background px-3 text-sm"
          />
        )}
      </form>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="rounded-lg border border-border bg-elevated divide-y divide-border">
        {items.map((item) => (
          <div
            key={item.id}
            className="px-4 py-3 flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-medium text-sm">{item.name}</p>
              <p className="font-mono text-xs text-muted">/{item.slug}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void handleDelete(item.id)}
              aria-label={`Delete ${item.name}`}
            >
              <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

