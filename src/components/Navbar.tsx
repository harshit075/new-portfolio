"use client";

import { useEffect, useState } from "react";
import { Home, Briefcase, User, Code, Mail, Terminal, Trophy, BookOpen, Bot } from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { id: "hero", label: "Home", icon: Home },
  { id: "about", label: "About Me", icon: User },
  { id: "projects", label: "Selected Works", icon: Briefcase },
  { id: "achievements", label: "Hall of Fame 🏆", icon: Trophy },
  { id: "skills", label: "Skills Pipeline", icon: Code },
  { id: "contact", label: "Get In Touch", icon: Mail },
];

export function Navbar({
  onOpenCli,
  botDocked = false,
  onToggleBotDock,
}: {
  onOpenCli: () => void;
  botDocked?: boolean;
  onToggleBotDock?: () => void;
}) {
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.5 } // Trigger when 50% of the section is visible
    );

    navItems.forEach((item) => {
      const section = document.getElementById(item.id);
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  const openItWorksWith = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.055);
          gain.gain.setValueAtTime(0.001, now + idx * 0.055);
          gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.055 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.055);
          osc.stop(now + idx * 0.055 + 0.24);
        });
        setTimeout(() => void ctx.close().catch(() => {}), 450);
      }
    } catch {
      // Ignore Web Audio restrictions and navigate immediately
    }
    setTimeout(() => {
      window.location.assign("https://itworkswith.harshitborana.cloud");
    }, 260);
  };

  return (
    <motion.nav 
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="fixed bottom-4 md:bottom-auto md:top-1/2 left-1/2 md:left-8 -translate-x-1/2 md:-translate-x-0 md:-translate-y-1/2 w-[95%] max-w-md md:w-16 md:max-w-none h-14 md:h-auto px-2 md:px-0 md:py-8 rounded-full bg-bg-secondary/40 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] dark:shadow-[0_8px_32px_rgba(0,255,255,0.05)] flex md:flex-col items-center justify-between md:justify-center md:gap-8 overflow-x-auto md:overflow-visible z-50"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => scrollToSection(item.id)}
            className="relative group flex flex-col items-center p-2 md:p-3 shrink-0 outline-none"
            title={item.label}
          >
            {/* Active background glow */}
            {isActive && (
              <motion.div
                layoutId="activeNavIndicator"
                className="absolute inset-0 bg-cyan/20 rounded-full shadow-[0_0_15px_rgba(0,255,255,0.3)]"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            
            <Icon 
              className={`w-5 h-5 md:w-6 md:h-6 relative z-10 transition-colors duration-300 ${
                isActive ? "text-cyan drop-shadow-[0_0_8px_rgba(0,255,255,0.8)]" : "text-text-muted group-hover:text-foreground"
              }`} 
            />
            
            {/* Tooltip for desktop */}
            <span className="hidden md:block absolute left-full ml-6 px-3 py-1.5 bg-foreground text-background text-xs font-bold uppercase tracking-widest rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              {item.label}
              {/* Tooltip triangle */}
              <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-foreground" />
            </span>
          </button>
        );
      })}
      
      {/* CLI Mode Toggle Button */}
      <div className="hidden md:block w-8 h-[1px] bg-white/10 my-2" />
      <button
        onClick={onOpenCli}
        className="relative group flex flex-col items-center p-2 md:p-3 shrink-0 outline-none"
        title="CLI Mode"
      >
        <Terminal className="w-5 h-5 md:w-6 md:h-6 relative z-10 transition-colors duration-300 text-[#58a6ff] group-hover:text-cyan drop-shadow-[0_0_8px_rgba(88,166,255,0.5)]" />
        
        <span className="hidden md:block absolute left-full ml-6 px-3 py-1.5 bg-foreground text-background text-xs font-bold uppercase tracking-widest rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
          CLI Mode
          <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-foreground" />
        </span>
      </button>

      {/* It Works With Publication Button */}
      <button
        type="button"
        onClick={openItWorksWith}
        className="relative group flex flex-col items-center p-2 md:p-3 shrink-0 outline-none cursor-pointer"
        title="It Works With"
        aria-label="Visit It Works With publication"
      >
        <BookOpen className="w-5 h-5 md:w-6 md:h-6 relative z-10 transition-colors duration-300 text-emerald-400 group-hover:text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" />

        <span className="hidden md:block absolute left-full ml-6 px-3 py-1.5 bg-foreground text-background text-xs font-bold uppercase tracking-widest rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
          It Works With
          <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-foreground" />
        </span>
      </button>

      {/* Seat / Free OpsBot Button */}
      {onToggleBotDock && (
        <button
          type="button"
          onClick={onToggleBotDock}
          aria-pressed={botDocked}
          aria-label={botDocked ? "Let OpsBot roam" : "Seat OpsBot by sidebar"}
          data-testid="navbar-bot-dock-btn"
          className="relative group flex flex-col items-center p-2 md:p-3 shrink-0 outline-none cursor-pointer"
          title={botDocked ? "Unseat Bot" : "Seat Bot"}
        >
          <Bot
            className={`w-5 h-5 md:w-6 md:h-6 relative z-10 transition-colors duration-300 ${
              botDocked
                ? "text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                : "text-text-muted group-hover:text-amber-300"
            }`}
          />

          <span className="hidden md:block absolute left-full ml-6 px-3 py-1.5 bg-foreground text-background text-xs font-bold uppercase tracking-widest rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            {botDocked ? "Free Bot" : "Seat Bot"}
            <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-foreground" />
          </span>
        </button>
      )}
    </motion.nav>
  );
}
