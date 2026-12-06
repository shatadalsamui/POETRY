"use client";

import React from "react";
import { usePathname } from "next/navigation";

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="w-full min-h-full page-enter-transition">
      {children}
    </div>
  );
}
