import Link from "next/link";
import { ArrowRight, ArrowDown, ShieldCheck, Server, Compass } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ArticleCard } from "@/components/articles/ArticleCard";
import {
  getPublishedArticles,
  getProjects,
  getSiteSettings,
} from "@/lib/content/service";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, { items: allArticles }, projects] = await Promise.all([
    getSiteSettings(),
    getPublishedArticles({ limit: 20 }),
    getProjects(),
  ]);

  const featuredArticle = allArticles.find((a) => a.featured) ?? allArticles[0];
  const latestArticles = allArticles.filter((a) => a.id !== featuredArticle?.id).slice(0, 4);
  const securityArticles = allArticles
    .filter((a) => a.category.slug === "security" || a.isSecurity)
    .slice(0, 2);
  const infraArticles = allArticles
    .filter(
      (a) =>
        a.category.slug === "infrastructure" ||
        a.category.slug === "devops-engineering"
    )
    .slice(0, 2);

  const chapters = [
    { id: "intro", label: "Intro" },
    ...(featuredArticle ? [{ id: "featured", label: "Featured" }] : []),
    ...(latestArticles.length > 0 ? [{ id: "latest", label: "Latest" }] : []),
    { id: "tracks", label: "Security & Infra" },
    { id: "projects", label: "Projects" },
    { id: "exploring", label: "Exploring" },
  ];

  return (
    <Container className="py-12 sm:py-16 space-y-24">
      <ScrollProgressBar chapters={chapters} />

      {/* Hero Introduction & Tagline */}
      <section
        id="intro"
        className="scroll-mt-24 max-w-3xl space-y-5 border-b border-border pb-14"
      >
        <Badge variant="accent">Exploring. Securing. Building.</Badge>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-foreground leading-[1.12]">
          {settings.siteName}
        </h1>
        <p className="text-lg sm:text-xl text-muted leading-relaxed">
          {settings.description}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/articles"
              className="inline-flex items-center gap-1.5 font-medium text-accent hover:text-accent-hover"
            >
              <span>Read all articles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/about" className="text-muted hover:text-foreground">
              About {settings.authorName}
            </Link>
          </div>
          <a
            href="#featured"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-muted hover:text-accent transition-colors"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Featured Article */}
      {featuredArticle && (
        <ScrollReveal>
          <section
            id="featured"
            aria-labelledby="featured-heading"
            className="scroll-mt-24 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 id="featured-heading" className="font-editorial text-2xl font-semibold">
                Featured Essay
              </h2>
            </div>
            <ArticleCard article={featuredArticle} featured />
          </section>
        </ScrollReveal>
      )}

      {/* Latest Articles */}
      {latestArticles.length > 0 && (
        <ScrollReveal delayMs={60}>
          <section
            id="latest"
            aria-labelledby="latest-heading"
            className="scroll-mt-24 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 id="latest-heading" className="font-editorial text-2xl font-semibold">
                Latest Articles
              </h2>
              <Link
                href="/articles"
                className="text-sm text-muted hover:text-foreground inline-flex items-center gap-1"
              >
                <span>View archive</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {latestArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* Security & Infrastructure Dual Sections */}
      <ScrollReveal delayMs={80}>
        <div id="tracks" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <section aria-labelledby="security-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="security-heading"
              className="font-editorial text-2xl font-semibold flex items-center gap-2"
            >
              <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" />
              <span>Security Research</span>
            </h2>
            <Link href="/security" className="text-sm text-muted hover:text-foreground">
              All security →
            </Link>
          </div>
          <div className="space-y-4">
            {securityArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>

        <section aria-labelledby="infra-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="infra-heading"
              className="font-editorial text-2xl font-semibold flex items-center gap-2"
            >
              <Server className="h-5 w-5 text-accent" aria-hidden="true" />
              <span>Infrastructure &amp; DevOps</span>
            </h2>
            <Link href="/infrastructure" className="text-sm text-muted hover:text-foreground">
              All infra →
            </Link>
          </div>
          <div className="space-y-4">
            {infraArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
        </div>
      </ScrollReveal>

      {/* Selected Projects */}
      <ScrollReveal delayMs={80}>
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="scroll-mt-24 space-y-5"
        >
        <div className="flex items-center justify-between">
          <h2 id="projects-heading" className="font-editorial text-2xl font-semibold">
            Selected Projects
          </h2>
          <Link href="/projects" className="text-sm text-muted hover:text-foreground">
            All projects →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {projects.slice(0, 3).map((project) => (
            <div
              key={project.id}
              className="rounded-lg border border-border bg-elevated p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="font-editorial text-lg font-semibold text-foreground">
                  {project.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{project.summary}</p>
              </div>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <Badge key={tech} variant="outline">
                      {tech}
                    </Badge>
                  ))}
                </div>
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-accent hover:underline"
                  >
                    <span>Source repository</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        </section>
      </ScrollReveal>

      {/* Currently Exploring */}
      <ScrollReveal delayMs={80}>
        <section
          id="exploring"
          aria-labelledby="exploring-heading"
          className="scroll-mt-24 rounded-lg border border-border bg-surface p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <h2
              id="exploring-heading"
              className="font-editorial text-xl font-semibold flex items-center gap-2"
            >
              <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Currently Exploring</span>
            </h2>
            <p className="text-sm text-muted max-w-2xl">{settings.currentlyExploring}</p>
          </div>
          <Link
            href="/now"
            className="shrink-0 text-sm font-medium text-accent hover:text-accent-hover"
          >
            Read /now →
          </Link>
        </section>
      </ScrollReveal>
    </Container>
  );
}

