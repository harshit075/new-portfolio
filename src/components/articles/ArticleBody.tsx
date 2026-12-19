"use client";

import { useEffect, useRef } from "react";

export function ArticleBody({ html }: { html: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const preElements = root.querySelectorAll("pre");
    const cleanups: Array<() => void> = [];

    preElements.forEach((pre) => {
      if (pre.querySelector("[data-copy-btn]")) return;
      pre.style.position = "relative";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-copy-btn", "true");
      btn.setAttribute("aria-label", "Copy code snippet");
      btn.textContent = "Copy";
      btn.className =
        "absolute top-2.5 right-2.5 px-2.5 py-1 text-xs font-mono rounded border border-border bg-elevated text-muted hover:text-foreground transition-colors cursor-pointer";

      const onClick = async () => {
        const code = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(code);
          btn.textContent = "Copied";
          setTimeout(() => {
            btn.textContent = "Copy";
          }, 1600);
        } catch {
          btn.textContent = "Error";
        }
      };

      btn.addEventListener("click", onClick);
      pre.appendChild(btn);
      cleanups.push(() => btn.removeEventListener("click", onClick));
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [html]);

  return (
    <div
      ref={containerRef}
      className="prose-editorial"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

