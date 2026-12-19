import Link from "next/link";
import { Container } from "@/components/ui/Container";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface/50 mt-20">
      <Container className="py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        <div className="space-y-2">
          <p className="font-editorial text-lg font-semibold text-foreground">
            itworkswith.
          </p>
          <p className="text-muted">Exploring. Securing. Building.</p>
          <p className="text-xs text-muted">
            A personal engineering publication by Harshit Borana.
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            Publication
          </p>
          <ul className="space-y-1.5 text-muted">
            <li>
              <Link href="/articles" className="hover:text-foreground">
                All Articles
              </Link>
            </li>
            <li>
              <Link href="/categories" className="hover:text-foreground">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/now" className="hover:text-foreground">
                Now
              </Link>
            </li>
            <li>
              <Link href="/uses" className="hover:text-foreground">
                Uses
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            Connect &amp; Feeds
          </p>
          <ul className="space-y-1.5 text-muted">
            <li>
              <a
                href="mailto:harshit@itworkswith.harshitborana.cloud"
                className="hover:text-foreground"
              >
                harshit@itworkswith.harshitborana.cloud
              </a>
            </li>
            <li>
              <a
                href="https://github.com/harshit075"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground"
              >
                GitHub
              </a>
            </li>
            <li className="flex items-center gap-3 pt-1">
              <Link href="/rss.xml" className="hover:text-foreground font-mono text-xs">
                RSS
              </Link>
              <Link href="/sitemap.xml" className="hover:text-foreground font-mono text-xs">
                Sitemap
              </Link>
              <Link href="/admin" className="hover:text-foreground font-mono text-xs">
                Admin
              </Link>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}

