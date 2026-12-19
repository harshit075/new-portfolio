import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const articleInputSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(180),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(slugRegex, "Slug must be lowercase kebab-case"),
  excerpt: z.string().trim().min(10, "Excerpt is required").max(500),
  coverImage: z.string().trim().url().nullable().optional().or(z.literal("")),
  content: z.string().trim().min(1, "Article content is required"),
  categoryId: z.string().trim().min(1, "Category is required"),
  tagNames: z.array(z.string().trim().min(1).max(40)).max(12).optional().default([]),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  featured: z.boolean().default(false),
  seoTitle: z.string().trim().max(160).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
  ogImage: z.string().trim().max(300).nullable().optional(),
  canonicalUrl: z.string().trim().max(300).nullable().optional(),
  isSecurity: z.boolean().default(false),
  cveId: z.string().trim().max(40).nullable().optional(),
  cvssScore: z.string().trim().max(20).nullable().optional(),
  cvssVersion: z.string().trim().max(10).nullable().optional(),
  affectedProduct: z.string().trim().max(160).nullable().optional(),
  vulnClass: z.string().trim().max(160).nullable().optional(),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL", "INFO"]).nullable().optional(),
  researchStatus: z.string().trim().max(100).nullable().optional(),
  disclosureStatus: z.string().trim().max(100).nullable().optional(),
  remediation: z.string().trim().max(1000).nullable().optional(),
  securityRefs: z.string().trim().max(1000).nullable().optional(),
  testingEnv: z.string().trim().max(200).nullable().optional(),
  disclosureNotes: z.string().trim().max(1000).nullable().optional(),
  labOnlyWarning: z.boolean().default(false),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(60).regex(slugRegex),
  description: z.string().trim().max(240).optional(),
});

export const tagInputSchema = z.object({
  name: z.string().trim().min(1).max(40),
  slug: z.string().trim().min(1).max(40).regex(slugRegex),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).regex(slugRegex),
  summary: z.string().trim().min(10).max(500),
  stack: z.array(z.string().trim().min(1)).max(15).default([]),
  repoUrl: z.string().trim().url().optional().or(z.literal("")),
  liveUrl: z.string().trim().url().optional().or(z.literal("")),
  featured: z.boolean().default(false),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(2).max(140),
  description: z.string().trim().min(10).max(400),
  authorName: z.string().trim().min(2).max(80),
  currentlyExploring: z.string().trim().min(5).max(400),
  contactEmail: z.string().trim().email(),
  githubUrl: z.string().trim().url(),
  linkedinUrl: z.string().trim().url(),
});

export const ALLOWED_UPLOAD_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
] as const;

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateUploadFile(file: { type: string; size: number }): {
  valid: boolean;
  error?: string;
} {
  if (
    !ALLOWED_UPLOAD_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_UPLOAD_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: "Unsupported file type. Allowed: PNG, JPEG, WEBP, AVIF.",
    };
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: "File size must be between 1 byte and 5 MB.",
    };
  }
  return { valid: true };
}

