"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, Edit3 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

interface AdminArticleRow {
  id: string;
  title: string;
  slug: string;
  status: string;
  featured: boolean;
  updatedAt: string;
  categoryName: string;
}

export function AdminArticlesClient({ initial }: { initial: AdminArticleRow[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/articles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== id));
      setConfirmId(null);
      router.refresh();
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-surface p-8 text-center space-y-3">
        <p className="text-muted">No articles in database yet.</p>
        <Button asChild>
          <Link href="/admin/articles/new">Create your first article</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-elevated divide-y divide-border">
      {items.map((art) => (
        <div
          key={art.id}
          className="p-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant={art.status === "PUBLISHED" ? "accent" : "outline"}>
                {art.status}
              </Badge>
              {art.featured && <Badge variant="warning">Featured</Badge>}
              <span className="font-mono text-xs text-muted">{art.categoryName}</span>
            </div>
            <h2 className="font-editorial text-lg font-semibold">
              <Link href={`/admin/articles/${art.id}`} className="hover:text-accent">
                {art.title}
              </Link>
            </h2>
            <p className="font-mono text-xs text-muted">
              /{art.slug} · Updated {formatDate(art.updatedAt)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/admin/articles/${art.id}`}>
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </Link>
            </Button>

            {confirmId === art.id ? (
              <div className="flex items-center gap-1.5">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => void handleDelete(art.id)}
                >
                  Confirm
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmId(null)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmId(art.id)}
                aria-label={`Delete ${art.title}`}
              >
                <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

