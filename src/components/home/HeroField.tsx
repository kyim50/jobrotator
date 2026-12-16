"use client";

import { useEffect, useRef } from "react";

/**
 * The hero background: a dot grid that fades out at its edges. With a mouse,
 * the dots near the cursor sharpen and a small frosted-glass lens trails the
 * pointer. Touch screens and reduced motion get the still grid only.
 */
export function HeroField() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = ref.current;
    const section = field?.parentElement;
    if (!field || !section) return;
    if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;

    let target = { x: 0, y: 0 };
    let pos = { x: 0, y: 0 };
    let frame = 0;
    let seen = false;

    const render = () => {
      // Ease toward the pointer so the lens glides rather than sticks.
      pos = { x: pos.x + (target.x - pos.x) * 0.16, y: pos.y + (target.y - pos.y) * 0.16 };
      field.style.setProperty("--mx", `${pos.x}px`);
      field.style.setProperty("--my", `${pos.y}px`);
      if (Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3) frame = requestAnimationFrame(render);
      else frame = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = section.getBoundingClientRect();
      target = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (!seen) {
        pos = target;
        seen = true;
      }
      field.style.setProperty("--on", "1");
      if (!frame) frame = requestAnimationFrame(render);
    };
    const onLeave = () => field.style.setProperty("--on", "0");

    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="hero-field pointer-events-none absolute inset-x-0 top-0 h-[46rem] overflow-hidden">
      <div className="hero-field__dots" />
      <div className="hero-field__lit" />
      <div className="hero-field__lens" />
    </div>
  );
}
