"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { PenTool } from "lucide-react";

function subscribePointerFine(callback: () => void) {
  const mq = window.matchMedia("(pointer: fine)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getPointerFineSnapshot(): boolean {
  return window.matchMedia("(pointer: fine)").matches;
}

function getServerPointerSnapshot(): boolean {
  return false;
}

function isClickableElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.tagName === "A" || target.tagName === "BUTTON") return true;
  if (target.classList.contains("cursor-pointer")) return true;
  return Boolean(target.closest("a, button, .cursor-pointer"));
}

export default function CustomCursor() {
  const isFinePointer = useSyncExternalStore(
    subscribePointerFine,
    getPointerFineSnapshot,
    getServerPointerSnapshot
  );

  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFinePointer) return;

    const el = cursorRef.current;
    if (!el) return;

    const state = {
      tx: -100,
      ty: -100,
      cx: -100,
      cy: -100,
      tScale: 1,
      cScale: 1,
      tRot: 0,
      cRot: 0,
      initialized: false,
      visible: false,
      rafId: 0 as number,
      lastTime: 0,
    };

    const tick = (now: number) => {
      const dt = state.lastTime ? Math.min(32, now - state.lastTime) : 16.67;
      state.lastTime = now;

      // Frame-rate independent smooth follow (~0.15s settle feel on 60Hz/120Hz/144Hz)
      const factor = 1 - Math.exp(-dt * 0.022);
      state.cx += (state.tx - state.cx) * factor;
      state.cy += (state.ty - state.cy) * factor;
      state.cScale += (state.tScale - state.cScale) * factor;
      state.cRot += (state.tRot - state.cRot) * factor;

      el.style.transform = `translate3d(${(state.cx - 4).toFixed(2)}px, ${(state.cy - 4).toFixed(2)}px, 0) scale(${state.cScale.toFixed(3)}) rotate(${state.cRot.toFixed(2)}deg)`;

      const settled =
        Math.abs(state.tx - state.cx) < 0.08 &&
        Math.abs(state.ty - state.cy) < 0.08 &&
        Math.abs(state.tScale - state.cScale) < 0.002 &&
        Math.abs(state.tRot - state.cRot) < 0.05;

      if (settled) {
        state.cx = state.tx;
        state.cy = state.ty;
        state.cScale = state.tScale;
        state.cRot = state.tRot;
        el.style.transform = `translate3d(${state.cx - 4}px, ${state.cy - 4}px, 0) scale(${state.cScale}) rotate(${state.cRot}deg)`;
        state.rafId = 0;
        state.lastTime = 0;
        return;
      }

      state.rafId = window.requestAnimationFrame(tick);
    };

    const scheduleFrame = () => {
      if (!state.rafId) {
        state.lastTime = 0;
        state.rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }
      state.tx = e.clientX;
      state.ty = e.clientY;

      if (!state.initialized) {
        state.cx = e.clientX;
        state.cy = e.clientY;
        state.initialized = true;
      }

      if (!state.visible) {
        state.visible = true;
        el.style.opacity = "1";
      }

      scheduleFrame();
    };

    const handlePointerOver = (e: PointerEvent) => {
      const hovering = isClickableElement(e.target);
      const nextScale = hovering ? 1.2 : 1;
      const nextRot = hovering ? -15 : 0;
      if (nextScale !== state.tScale || nextRot !== state.tRot) {
        state.tScale = nextScale;
        state.tRot = nextRot;
        scheduleFrame();
      }
    };

    const handlePointerLeave = () => {
      state.visible = false;
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerover", handlePointerOver, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("mouseleave", handlePointerLeave);
      if (state.rafId) {
        window.cancelAnimationFrame(state.rafId);
      }
    };
  }, [isFinePointer]);

  if (!isFinePointer) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[9999] hidden md:flex items-center justify-center text-[var(--color-antique-gold)] drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] origin-top-left will-change-transform"
      style={{
        opacity: 0,
        transform: "translate3d(-100px, -100px, 0)",
      }}
    >
      <PenTool className="w-7 h-7" strokeWidth={1.5} />
    </div>
  );
}
