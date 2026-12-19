import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import {
  INITIAL_CATEGORIES,
  INITIAL_ARTICLES,
  INITIAL_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from "../src/lib/content/seed-data";

const prisma = new PrismaClient();

async function main() {
  const adminEmail =
    process.env.ADMIN_EMAIL || "harshit@itworkswith.harshitborana.cloud";
  let passwordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!passwordHash) {
    const devPassword = process.env.ADMIN_DEV_PASSWORD || "change-me-in-local-dev";
    passwordHash = await bcrypt.hash(devPassword, 12);
  }

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Harshit Borana" },
    create: {
      email: adminEmail,
      name: "Harshit Borana",
      passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: DEFAULT_SITE_SETTINGS,
  });

  const categoryMap = new Map<string, string>();
  for (const cat of INITIAL_CATEGORIES) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder },
      create: cat,
    });
    categoryMap.set(cat.slug, created.id);
  }

  for (const proj of INITIAL_PROJECTS) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: proj,
      create: proj,
    });
  }

  for (const art of INITIAL_ARTICLES) {
    const categoryId = categoryMap.get(art.categorySlug);
    if (!categoryId) continue;

    const tagIds: string[] = [];
    for (const tagName of art.tags) {
      const tagSlug = tagName.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
      const tag = await prisma.tag.upsert({
        where: { slug: tagSlug },
        update: { name: tagName },
        create: { name: tagName, slug: tagSlug },
      });
      tagIds.push(tag.id);
    }

    const existing = await prisma.article.findUnique({ where: { slug: art.slug } });
    if (!existing) {
      await prisma.article.create({
        data: {
          title: art.title,
          slug: art.slug,
          excerpt: art.excerpt,
          content: art.content,
          status: art.status,
          featured: art.featured,
          readingTime: art.readingTime,
          publishedAt: new Date(art.publishedAt),
          isSecurity: art.isSecurity,
          severity: art.severity,
          affectedProduct: art.affectedProduct,
          vulnClass: art.vulnClass,
          researchStatus: art.researchStatus,
          disclosureStatus: art.disclosureStatus,
          remediation: art.remediation,
          testingEnv: art.testingEnv,
          disclosureNotes: art.disclosureNotes,
          labOnlyWarning: art.labOnlyWarning ?? false,
          authorId: admin.id,
          categoryId,
          tags: {
            create: tagIds.map((tagId) => ({ tagId })),
          },
        },
      });
    }
  }

  console.log("Seeded It Works With database successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

