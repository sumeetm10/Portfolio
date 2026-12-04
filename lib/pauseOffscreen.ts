import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Pause infinite "ambient" tweens while their section is off-screen and
 * resume them when it scrolls back into view. Without this, looping
 * animations (blurred blobs, bobbing, pulses) keep the GPU busy on every
 * frame even when nobody can see them.
 *
 * Call inside a useGSAP callback: the ScrollTrigger it creates joins that
 * context and is cleaned up with it.
 */
export function pauseWhenOffscreen(
  trigger: Element | null | undefined,
  tweens: gsap.core.Animation[]
) {
  if (!trigger || tweens.length === 0) return;
  gsap.registerPlugin(ScrollTrigger);

  const st = ScrollTrigger.create({
    trigger,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => {
      tweens.forEach((t) => (self.isActive ? t.resume() : t.pause()));
    },
  });

  // onToggle only fires on changes — apply the initial state ourselves.
  if (!st.isActive) tweens.forEach((t) => t.pause());
}
