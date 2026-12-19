"use client";

import { useEffect, useState } from "react";

export interface ScrollChapter {
  id: string;
  label: string;
}

interface ScrollProgressBarProps {
  chapters?: ScrollChapter[];
}

export function ScrollProgressBar({ chapters = [] }: ScrollProgressBarProps) {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string>(chapters[0]?.id ?? "");

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  useEffect(() => {
    if (!chapters.length) return;
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  return (
    <>
      {/* Top hairline scroll progress */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-40 h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-accent transition-[width] duration-75 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Desktop floating chapter rail */}
      {chapters.length > 0 && (
        <nav
          aria-label="Page sections"
          className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
        >
          {chapters.map((chapter, idx) => {
            const isActive = activeId === chapter.id;
            return (
              <a
                key={chapter.id}
                href={`#${chapter.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(chapter.id)?.scrollIntoView({
                    behavior: window.matchMedia(
                      "(prefers-reduced-motion: reduce)"
                    ).matches
                      ? "auto"
                      : "smooth",
                    block: "start",
                  });
                }}
                className="group flex items-center gap-2.5 text-right focus:outline-none"
              >
                <span
                  className={`font-mono text-[10px] uppercase tracking-widest transition-all duration-200 ${
                    isActive
                      ? "text-accent opacity-100 translate-x-0"
                      : "text-muted opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0"
                  }`}
                >
                  0{idx + 1} · {chapter.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`block rounded-full transition-all duration-200 ${
                    isActive
                      ? "h-2.5 w-2.5 bg-accent ring-4 ring-accent/15"
                      : "h-1.5 w-1.5 bg-border group-hover:bg-muted"
                  }`}
                />
              </a>
            );
          })}
        </nav>
      )}
    </>
  );
}

