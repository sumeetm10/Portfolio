"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

// =============================================================
// CinematicIntro — opening title that hands off to the Hero.
// -----------------------------------------------------------
// The name appears centered on a dark card, then glides to the
// exact spot where the Hero's name sits while the card fades
// away — so the title "lands" in the page instead of cutting.
//
// The intro name uses the same font, size and tracking as the
// Hero <h1>, so the move is a pure translate (no scaling blur).
//
// Plays ONCE per browser session (sessionStorage), skippable with
// any click/keypress. Dispatches "ss:intro-done" when finished.
// Skipped for repeat visits and prefers-reduced-motion.
// =============================================================

const INTRO_KEY = "ss-intro-seen";
export const INTRO_DONE_EVENT = "ss:intro-done";

function safeGet(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(key: string, v: string) {
  try {
    window.sessionStorage.setItem(key, v);
  } catch {
    /* private mode — intro just replays next visit */
  }
}

function Chars({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((c, i) => (
        <span key={i} className="char inline-block will-change-transform">
          {c === " " ? " " : c}
        </span>
      ))}
    </>
  );
}

export default function CinematicIntro() {
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Decide once on mount whether the intro should play.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (safeGet(INTRO_KEY) || reduced) {
      if (reduced) safeSet(INTRO_KEY, "1");
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      return;
    }
    setShow(true);
  }, []);

  useEffect(() => {
    if (!show || !ref.current) return;
    const root = ref.current;

    const finish = () => {
      safeSet(INTRO_KEY, "1");
      // Hero reveals its own name on this event — dispatch BEFORE unmounting
      // so there is never a frame with no name on screen.
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      setShow(false);
    };

    // Offset from an intro line to the matching Hero line. Returns null when
    // the hero name isn't on screen (e.g. restored scroll position).
    const offsetTo = (introSel: string, heroSel: string) => {
      const a = root.querySelector<HTMLElement>(introSel);
      const b = document.querySelector<HTMLElement>(heroSel);
      if (!a || !b) return null;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      if (rb.bottom < 0 || rb.top > window.innerHeight) return null;
      return { x: rb.left - ra.left, y: rb.top - ra.top };
    };

    let tl: gsap.core.Timeline | null = null;

    const ctx = gsap.context(() => {
      tl = gsap.timeline({ onComplete: finish });

      tl.to(root, { opacity: 1, duration: 0.18, ease: "none" })
        .from(
          ".intro-eyebrow",
          { opacity: 0, y: 14, duration: 0.45, ease: "power3.out" },
          0.15
        )
        .from(
          ".intro-l1 .char",
          { yPercent: 120, duration: 0.8, stagger: 0.035, ease: "expo.out" },
          0.3
        )
        .from(
          ".intro-l2 .char",
          { yPercent: 120, duration: 0.8, stagger: 0.03, ease: "expo.out" },
          0.45
        )
        .from(
          ".intro-tag",
          { opacity: 0, y: 10, duration: 0.45, ease: "power3.out" },
          "-=0.35"
        )
        .to({}, { duration: 0.45 }) // brief hold on the full card
        // Clear the supporting text, leaving only the name
        .to(".intro-extra", { opacity: 0, duration: 0.35, ease: "power2.out" })
        .addLabel("move")
        // The masks only exist for the letter reveal — open them so the
        // lines are not clipped as they travel.
        .set(".intro-mask", { overflow: "visible" }, "move")
        // Glide each line to the Hero name's position. Function values are
        // resolved when the tween starts, so layout is measured at that moment.
        .to(
          ".intro-l1",
          {
            x: () => offsetTo(".intro-l1", ".name-line-1")?.x ?? 0,
            y: () => offsetTo(".intro-l1", ".name-line-1")?.y ?? 0,
            duration: 1,
            ease: "power3.inOut",
          },
          "move"
        )
        .to(
          ".intro-l2",
          {
            x: () => offsetTo(".intro-l2", ".name-line-2")?.x ?? 0,
            y: () => offsetTo(".intro-l2", ".name-line-2")?.y ?? 0,
            duration: 1,
            ease: "power3.inOut",
          },
          "move"
        )
        // Card dissolves as the name travels, revealing the page behind it
        .to(".intro-bg", { opacity: 0, duration: 1, ease: "power2.inOut" }, "move")
        // If the hero name is off-screen there is nowhere to land — fade out
        .to(
          ".intro-name",
          {
            opacity: () => (offsetTo(".intro-l1", ".name-line-1") ? 1 : 0),
            duration: 0.6,
          },
          "move"
        );
    }, root);

    // Any input skips straight to the end (onComplete still fires).
    const skip = () => tl?.progress(1);
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);

    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      ctx.revert();
    };
  }, [show]);

  if (!show) return null;

  return (
    <div
      ref={ref}
      role="presentation"
      aria-hidden
      className="fixed inset-0 z-[180] opacity-0 flex items-center justify-center"
    >
      {/* Card background — fades out separately from the name */}
      <div className="intro-bg absolute inset-0 bg-bg">
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[360px] w-[680px] rounded-full bg-accent/10 blur-[130px]" />
      </div>

      <div className="relative text-center px-6">
        <div className="intro-eyebrow intro-extra font-mono text-[10px] sm:text-xs uppercase tracking-[0.4em] text-ink-subtle mb-6">
          A portfolio by
        </div>

        {/* Same type classes as the Hero <h1> so the handoff is seamless */}
        <div className="intro-name font-display font-medium text-display-xl leading-[0.95] tracking-tight text-ink">
          <span className="intro-mask block overflow-hidden">
            <span className="intro-l1 inline-block will-change-transform">
              <Chars text="Sumeet" />
            </span>
          </span>
          <span className="intro-mask block overflow-hidden">
            <span className="intro-l2 inline-block will-change-transform text-accent">
              <Chars text="Shrestha." />
            </span>
          </span>
        </div>

        <div className="intro-tag intro-extra mt-6 font-mono text-xs sm:text-sm text-ink-muted">
          Full-stack developer — told in three acts
        </div>

        <div className="intro-extra mt-10 font-mono text-[9px] uppercase tracking-[0.3em] text-ink-dim">
          click anywhere to skip
        </div>
      </div>
    </div>
  );
}
