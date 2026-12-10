"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin, Briefcase, GraduationCap, Sparkles } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { about, siteConfig } from "@/lib/data";
import { pauseWhenOffscreen } from "@/lib/pauseOffscreen";

// =============================================================
// About — cinematic image composition
// -----------------------------------------------------------
// New layout:
//   Background:  big "FULL-STACK · DEVELOPER" marquee text
//   Left col:    bio paragraphs
//   Right col:   photo with corner brackets + scanline + 4 floating chips
//   Below:       full-width stat row with animated counters
// =============================================================

function parseStat(value: string): { number: number | null; suffix: string } {
  const m = value.match(/^(\d+)(.*)$/);
  if (!m) return { number: null, suffix: value };
  return { number: parseInt(m[1], 10), suffix: m[2] };
}

// Marquee row repeated so it loops seamlessly
const marqueeText = "FULL-STACK · DEVELOPER · ";

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const compositionRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);

      // -------------------- Entrance animations --------------------
      gsap.from(".about-paragraph", {
        opacity: 0,
        y: 30,
        duration: 0.8,
        stagger: 0.15,
        ease: "expo.out",
        scrollTrigger: { trigger: ".about-text", start: "top 80%" },
      });

      gsap.from(".about-stat", {
        opacity: 0,
        y: 30,
        duration: 0.7,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".about-stats", start: "top 85%" },
      });

      // Animated counter for stats with digits
      gsap.utils.toArray<HTMLElement>("[data-counter]").forEach((el) => {
        const target = parseFloat(el.dataset.target || "0");
        const suffix = el.dataset.suffix || "";
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.val)}${suffix}`;
          },
        });
      });

      // -------------------- Photo entrance --------------------
      gsap.from(".about-photo", {
        opacity: 0,
        scale: 0.85,
        rotation: -3,
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: ".about-photo", start: "top 85%" },
      });

      // Chip entrance — each one pops in from a random angle
      gsap.from(".about-chip", {
        opacity: 0,
        scale: 0,
        rotation: () => gsap.utils.random(-25, 25),
        y: () => gsap.utils.random(30, 60),
        duration: 0.9,
        stagger: 0.15,
        ease: "power3.out",
        delay: 0.4,
        scrollTrigger: { trigger: ".photo-composition", start: "top 75%" },
      });

      // -------------------- Continuous (idle) animations --------------------

      const loops: gsap.core.Tween[] = [];

      // Photo gently bobs up and down
      loops.push(gsap.to(".about-photo", {
        y: -8,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: 1.4, // after entrance settles
      }));

      // Each chip drifts subtly on its own rhythm
      gsap.utils.toArray<HTMLElement>(".about-chip").forEach((chip, i) => {
        loops.push(gsap.to(chip, {
          y: `+=${gsap.utils.random(-10, 10)}`,
          rotation: `+=${gsap.utils.random(-2, 2)}`,
          duration: gsap.utils.random(4, 7),
          delay: 1.2 + i * 0.3,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }));
      });

      pauseWhenOffscreen(ref.current, loops);

      // -------------------- Mouse parallax on the photo composition --------------------
      const comp = compositionRef.current;
      if (comp) {
        const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        if (fineHover) {
          // NB: parallax is intentionally applied ONLY to the photo, not the
          // chips. Animating .about-chip's y here would overwrite the chips'
          // continuous Y-drift tween (they share the y property), killing the
          // ambient float after the first hover.
          const onMove = (e: MouseEvent) => {
            const r = comp.getBoundingClientRect();
            const x = (e.clientX - (r.left + r.width / 2)) / r.width;
            const y = (e.clientY - (r.top + r.height / 2)) / r.height;
            gsap.to(".about-photo", {
              rotateY: x * 6,
              rotateX: -y * 6,
              duration: 0.6,
              ease: "power2.out",
              transformPerspective: 1000,
              overwrite: "auto",
            });
          };
          const onLeave = () => {
            gsap.to(".about-photo", {
              rotateY: 0,
              rotateX: 0,
              duration: 0.7,
              ease: "power3.out",
              overwrite: "auto",
            });
          };
          comp.addEventListener("mousemove", onMove);
          comp.addEventListener("mouseleave", onLeave);
          return () => {
            comp.removeEventListener("mousemove", onMove);
            comp.removeEventListener("mouseleave", onLeave);
          };
        }
      }
    },
    { scope: ref }
  );

  return (
    <section
      ref={ref}
      id="about"
      className="relative py-32 px-6 lg:px-10 max-w-7xl mx-auto overflow-hidden"
    >
      <SectionHeading
        eyebrow="Chapter 01 — The Person"
        title={about.heading}
        description="A bit about who I am, how I work, and what I'm building toward."
      />

      {/* Background watermark marquee — slowly scrolls behind everything */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 overflow-hidden select-none"
      >
        <div className="marquee-track text-[16vw] lg:text-[14vw] font-display font-bold tracking-tighter text-ink/[0.035] whitespace-nowrap leading-none">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="inline-block pr-8">
              {marqueeText}
            </span>
          ))}
        </div>
      </div>

      {/* Main grid */}
      <div className="relative grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left — bio paragraphs */}
        <div className="about-text lg:col-span-6 space-y-6">
          {about.paragraphs.map((p, i) => (
            <p
              key={i}
              className="about-paragraph text-lg md:text-xl text-ink-muted leading-relaxed"
            >
              {p}
            </p>
          ))}
        </div>

        {/* Right — photo composition with floating chips */}
        <div
          ref={compositionRef}
          className="photo-composition lg:col-span-6 relative flex items-center justify-center min-h-[560px]"
        >
          {/* Main photo — transparent cutout with a red glow behind it */}
          <div
            ref={photoRef}
            className="about-photo relative w-[300px] sm:w-[360px] lg:w-[420px] will-change-transform"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              aria-hidden
              className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 h-[75%] w-[90%] rounded-full bg-accent/30 blur-[80px]"
            />
            <Image
              src={siteConfig.aboutPhoto}
              alt={`${siteConfig.name} — ${siteConfig.role}`}
              width={800}
              height={1124}
              sizes="(max-width: 640px) 300px, (max-width: 1024px) 360px, 420px"
              className="relative h-auto w-full [filter:drop-shadow(0_0_26px_rgb(var(--c-accent)/0.45))_drop-shadow(0_0_2px_rgb(var(--c-accent)/0.6))]"
            />
          </div>

          {/* Floating chips around the photo */}
          <FloatingChip
            className="absolute top-[6%] -right-2 sm:-right-6"
            icon={<Briefcase size={12} className="text-emerald-400" />}
            eyebrow="Working at"
            label="NepseTrading"
            sublabel="Senior Developer"
          />

          <FloatingChip
            className="absolute top-[34%] -left-4 sm:-left-10"
            icon={<MapPin size={12} className="text-red-400" />}
            eyebrow="Based in"
            label="Kathmandu"
            sublabel="Nepal · GMT+5:45"
          />

          <FloatingChip
            className="absolute bottom-[18%] -right-4 sm:-right-12"
            icon={<GraduationCap size={12} className="text-amber-400" />}
            eyebrow="Studying"
            label="BCSIT"
            sublabel="Shubhashree College"
          />

          <FloatingChip
            className="absolute bottom-[2%] left-2 sm:-left-4"
            icon={<Sparkles size={12} className="text-signal" />}
            eyebrow="Status"
            label="Open to freelance"
            sublabel="Replies in ~24h"
            pulse
          />
        </div>
      </div>

      {/* Stats row — full width, below */}
      <div className="about-stats relative mt-20 pt-10 border-t border-line grid grid-cols-2 sm:grid-cols-4 gap-6">
        {about.stats.map((s) => {
          const { number, suffix } = parseStat(s.value);
          return (
            <div key={s.label} className="about-stat">
              {number !== null ? (
                <div
                  className="font-display text-4xl md:text-5xl font-medium text-signal tabular-nums"
                  data-counter
                  data-target={number}
                  data-suffix={suffix}
                >
                  0{suffix}
                </div>
              ) : (
                <div className="font-display text-4xl md:text-5xl font-medium text-signal">
                  {s.value}
                </div>
              )}
              <div className="text-xs font-mono uppercase tracking-widest text-ink-subtle mt-2">
                {s.label}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// =============================================================
// FloatingChip — small info card that floats around the photo
// =============================================================
function FloatingChip({
  className,
  icon,
  eyebrow,
  label,
  sublabel,
  pulse = false,
}: {
  className?: string;
  icon: React.ReactNode;
  eyebrow: string;
  label: string;
  sublabel: string;
  pulse?: boolean;
}) {
  return (
    <div
      className={`about-chip rounded-xl border border-line bg-bg-soft/90 backdrop-blur-md p-3 pl-3.5 pr-4 shadow-lg shadow-black/20 will-change-transform ${className ?? ""}`}
      style={{ minWidth: 160 }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        {pulse && (
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-signal opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
        )}
        {icon}
        <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-ink-subtle">
          {eyebrow}
        </span>
      </div>
      <div className="font-medium text-sm text-ink leading-tight">{label}</div>
      <div className="text-[11px] text-ink-muted mt-0.5">{sublabel}</div>
    </div>
  );
}
