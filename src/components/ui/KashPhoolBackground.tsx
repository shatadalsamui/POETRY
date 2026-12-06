"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

const BACKGROUNDS = [
  "/bg-1.webp",
  "/bg-2.webp",
  "/bg-3.webp",
  "/bg-4.webp",
  "/bg-5.webp",
];

const CYCLE_MS = 10000;
const FADE_MS = 3000;

interface SlideState {
  currentIndex: number;
  prevIndex: number | null;
}

export default function KashPhoolBackground() {
  const [{ currentIndex, prevIndex }, setSlide] = useState<SlideState>({
    currentIndex: 0,
    prevIndex: null,
  });
  const currentIndexRef = useRef(0);

  useEffect(() => {
    let cycleTimer: ReturnType<typeof setTimeout> | null = null;
    let cleanupTimer: ReturnType<typeof setTimeout> | null = null;

    const advance = () => {
      const prev = currentIndexRef.current;
      const next = (prev + 1) % BACKGROUNDS.length;
      currentIndexRef.current = next;

      setSlide({ currentIndex: next, prevIndex: prev });

      if (cleanupTimer) clearTimeout(cleanupTimer);
      cleanupTimer = setTimeout(() => {
        setSlide((s) => (s.prevIndex === prev ? { ...s, prevIndex: null } : s));
      }, FADE_MS + 150);
    };

    const scheduleNext = () => {
      if (cycleTimer) clearTimeout(cycleTimer);
      if (document.hidden) return;
      cycleTimer = setTimeout(() => {
        advance();
        scheduleNext();
      }, CYCLE_MS);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (cycleTimer) clearTimeout(cycleTimer);
        cycleTimer = null;
      } else {
        scheduleNext();
      }
    };

    scheduleNext();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (cycleTimer) clearTimeout(cycleTimer);
      if (cleanupTimer) clearTimeout(cleanupTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const nextIndex = (currentIndex + 1) % BACKGROUNDS.length;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[var(--color-vintage-ivory)] [contain:strict]"
    >
      <div className="absolute inset-0 opacity-80">
        {BACKGROUNDS.map((src, idx) => {
          const isCurrent = idx === currentIndex;
          const isPrev = idx === prevIndex;
          const isNext = idx === nextIndex;

          if (!isCurrent && !isPrev && !isNext) return null;

          return (
            <div
              key={src}
              className={`absolute inset-0 transition-opacity duration-[3000ms] ease-in-out ${
                isCurrent ? "opacity-100" : "opacity-0"
              } ${isCurrent || isPrev ? "kash-bg-slide" : ""}`}
              style={{
                zIndex: isCurrent ? 2 : isPrev ? 1 : 0,
              }}
            >
              <Image
                src={src}
                alt={`Autumn Landscape ${idx + 1}`}
                fill
                sizes="100vw"
                className="object-cover object-center"
                quality={75}
                preload={idx === 0}
                loading="eager"
              />
            </div>
          );
        })}
      </div>

      {/* Top ivory fade replacing expensive CSS mask-image on an animating layer */}
      <div className="absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-[var(--color-vintage-ivory)] to-transparent" />

      {/* Extra soft vintage ivory gradient on bottom to keep text perfectly readable */}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-vintage-ivory)]/40 via-transparent to-transparent opacity-50" />
    </div>
  );
}
