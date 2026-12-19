"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { slugify } from "@/lib/utils";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export interface ArticleEditorInitialData {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  categoryId: string;
  tagNames: string[];
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  seoTitle?: string;
  seoDescription?: string;
  isSecurity: boolean;
  cveId?: string;
  cvssScore?: string;
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INFO" | "";
  remediation?: string;
  labOnlyWarning: boolean;
}

export function ArticleEditor({
  categories,
  initial,
}: {
  categories: CategoryOption[];
  initial?: ArticleEditorInitialData;
}) {
  const router = useRouter();
  const [articleId, setArticleId] = useState<string | undefined>(initial?.id);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [content, setContent] = useState(initial?.content ?? "## Introduction\n\n");
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ?? categories[0]?.id ?? ""
  );
  const [tagsRaw, setTagsRaw] = useState((initial?.tagNames ?? []).join(", "));
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">(
    initial?.status ?? "DRAFT"
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [isSecurity, setIsSecurity] = useState(initial?.isSecurity ?? false);
  const [cveId, setCveId] = useState(initial?.cveId ?? "");
  const [cvssScore, setCvssScore] = useState(initial?.cvssScore ?? "");
  const [severity, setSeverity] = useState(initial?.severity ?? "");
  const [remediation, setRemediation] = useState(initial?.remediation ?? "");
  const [labOnlyWarning, setLabOnlyWarning] = useState(initial?.labOnlyWarning ?? false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const buildPayload = useCallback(
    (overrideStatus?: "DRAFT" | "PUBLISHED" | "ARCHIVED") => ({
      title,
      slug: slug || slugify(title),
      excerpt,
      content,
      categoryId,
      tagNames: tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status: overrideStatus ?? status,
      featured,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      isSecurity,
      cveId: cveId || null,
      cvssScore: cvssScore || null,
      severity: severity || null,
      remediation: remediation || null,
      labOnlyWarning,
    }),
    [
      title,
      slug,
      excerpt,
      content,
      categoryId,
      tagsRaw,
      status,
      featured,
      seoTitle,
      seoDescription,
      isSecurity,
      cveId,
      cvssScore,
      severity,
      remediation,
      labOnlyWarning,
    ]
  );

  const persistArticle = useCallback(
    async (overrideStatus?: "DRAFT" | "PUBLISHED" | "ARCHIVED") => {
      setSaveState("saving");
      setErrorMsg(null);
      try {
        const payload = buildPayload(overrideStatus);
        const url = articleId
          ? `/api/admin/articles/${articleId}`
          : "/api/admin/articles";
        const method = articleId ? "PATCH" : "POST";

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setSaveState("error");
          setErrorMsg(data.error || "Failed to save article");
          return;
        }
        if (data.item?.id && !articleId) {
          setArticleId(data.item.id);
        }
        if (overrideStatus) {
          setStatus(overrideStatus);
        }
        setSaveState("saved");
        router.refresh();
      } catch {
        setSaveState("error");
        setErrorMsg("Network error while saving");
      }
    },
    [articleId, buildPayload, router]
  );

  // Safe draft autosave when editing an existing draft
  useEffect(() => {
    if (!articleId || status !== "DRAFT" || !title.trim() || !excerpt.trim()) return;
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      void persistArticle("DRAFT");
    }, 2000);
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [articleId, status, title, excerpt, content, persistArticle]);

  const insertSnippet = (snippet: string) => {
    setContent((prev) => `${prev}\n${snippet}\n`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs uppercase px-2 py-1 rounded bg-surface border border-border">
            {status}
          </span>
          <span className="font-mono text-xs text-muted" role="status">
            {saveState === "saving" && "Saving..."}
            {saveState === "saved" && "Saved"}
            {saveState === "error" && (errorMsg || "Error saving")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void persistArticle("DRAFT")}
            data-testid="save-draft-btn"
          >
            Save Draft
          </Button>
          <Button
            size="sm"
            onClick={() => void persistArticle("PUBLISHED")}
            data-testid="publish-article-btn"
          >
            Publish
          </Button>
          {articleId && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void persistArticle("ARCHIVED")}
            >
              Archive
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="art-title" className="block text-sm font-medium">
            Title
          </label>
          <input
            id="art-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!articleId) setSlug(slugify(e.target.value));
            }}
            data-testid="editor-title"
            className="w-full h-10 rounded-md border border-border bg-elevated px-3 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="art-slug" className="block text-sm font-medium">
            Slug
          </label>
          <input
            id="art-slug"
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            data-testid="editor-slug"
            className="w-full h-10 rounded-md border border-border bg-elevated px-3 text-sm font-mono"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="art-excerpt" className="block text-sm font-medium">
          Excerpt
        </label>
        <textarea
          id="art-excerpt"
          rows={2}
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          data-testid="editor-excerpt"
          className="w-full rounded-md border border-border bg-elevated p-3 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="art-category" className="block text-sm font-medium">
            Category
          </label>
          <select
            id="art-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full h-10 rounded-md border border-border bg-elevated px-3 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="art-tags" className="block text-sm font-medium">
            Tags (comma-separated)
          </label>
          <input
            id="art-tags"
            type="text"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="kubernetes, trivy, aws"
            className="w-full h-10 rounded-md border border-border bg-elevated px-3 text-sm"
          />
        </div>

        <div className="flex items-end gap-4 pb-2">
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <span>Featured</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={isSecurity}
              onChange={(e) => setIsSecurity(e.target.checked)}
            />
            <span>Security Metadata</span>
          </label>
        </div>
      </div>

      {isSecurity && (
        <div className="rounded-lg border border-border bg-surface p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="CVE ID (optional)"
            value={cveId}
            onChange={(e) => setCveId(e.target.value)}
            className="h-9 rounded border border-border bg-elevated px-3 text-sm"
          />
          <input
            type="text"
            placeholder="CVSS Score (optional)"
            value={cvssScore}
            onChange={(e) => setCvssScore(e.target.value)}
            className="h-9 rounded border border-border bg-elevated px-3 text-sm"
          />
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value as typeof severity)}
            className="h-9 rounded border border-border bg-elevated px-3 text-sm"
          >
            <option value="">Severity (optional)</option>
            <option value="INFO">INFO</option>
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>
          <input
            type="text"
            placeholder="Recommended remediation"
            value={remediation}
            onChange={(e) => setRemediation(e.target.value)}
            className="sm:col-span-2 h-9 rounded border border-border bg-elevated px-3 text-sm"
          />
          <label className="inline-flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={labOnlyWarning}
              onChange={(e) => setLabOnlyWarning(e.target.checked)}
            />
            <span>Show Lab-Only Warning</span>
          </label>
        </div>
      )}

      {/* Markdown Toolbar & Write / Preview Tabs */}
      <div className="rounded-lg border border-border bg-elevated overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTab("write")}
              className={`px-3 py-1 text-xs rounded cursor-pointer ${
                tab === "write" ? "bg-accent text-white font-medium" : "text-muted"
              }`}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setTab("preview")}
              className={`px-3 py-1 text-xs rounded cursor-pointer ${
                tab === "preview" ? "bg-accent text-white font-medium" : "text-muted"
              }`}
            >
              Preview
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            <button
              type="button"
              onClick={() => insertSnippet("## Heading")}
              className="px-2 py-1 rounded border border-border hover:bg-background cursor-pointer"
            >
              H2
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("```bash\necho 'hello'\n```")}
              className="px-2 py-1 rounded border border-border hover:bg-background cursor-pointer"
            >
              Code
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("> **Callout:** Defensive note here.")}
              className="px-2 py-1 rounded border border-border hover:bg-background cursor-pointer"
            >
              Callout
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("| Column | Value |\n| --- | --- |\n| Key | Val |")}
              className="px-2 py-1 rounded border border-border hover:bg-background cursor-pointer"
            >
              Table
            </button>
          </div>
        </div>

        {tab === "write" ? (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={16}
            data-testid="editor-content"
            aria-label="Article Markdown Content"
            className="w-full p-4 bg-transparent font-mono text-sm outline-none resize-y"
          />
        ) : (
          <div className="p-6 prose-editorial whitespace-pre-wrap text-sm">
            {content}
          </div>
        )}
      </div>

      {/* SEO Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
        <input
          type="text"
          placeholder="SEO Title (optional)"
          value={seoTitle}
          onChange={(e) => setSeoTitle(e.target.value)}
          className="h-9 rounded border border-border bg-elevated px-3 text-sm"
        />
        <input
          type="text"
          placeholder="SEO Description (optional)"
          value={seoDescription}
          onChange={(e) => setSeoDescription(e.target.value)}
          className="h-9 rounded border border-border bg-elevated px-3 text-sm"
        />
      </div>
    </div>
  );
}

