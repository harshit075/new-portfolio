import type { Metadata } from "next";
import { Inter, Newsreader, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CinematicIntro } from "@/components/experience/CinematicIntro";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://itworkswith.harshitborana.cloud";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "It Works With — Exploring. Securing. Building.",
    template: "%s | It Works With",
  },
  description:
    "A personal space for engineering thoughts, security research, infrastructure experiments and things worth sharing.",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "It Works With",
    title: "It Works With — Exploring. Securing. Building.",
    description:
      "A personal space for engineering thoughts, security research, infrastructure experiments and things worth sharing.",
  },
  twitter: {
    card: "summary_large_image",
    title: "It Works With — Exploring. Securing. Building.",
    description:
      "A personal space for engineering thoughts, security research, infrastructure experiments and things worth sharing.",
  },
  alternates: {
    types: {
      "application/rss+xml": `${siteUrl}/rss.xml`,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <CinematicIntro />
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}

