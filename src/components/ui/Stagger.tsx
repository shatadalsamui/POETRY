"use client";

import React, { useMemo } from "react";
import { motion, Variants } from "framer-motion";

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 120,
      damping: 25,
    },
  },
};

export function StaggerContainer({ children, className, delay = 0.1 }: StaggerProps) {
  const containerVariants = useMemo<Variants>(
    () => ({
      hidden: { opacity: 0 },
      show: {
        opacity: 1,
        transition: {
          staggerChildren: delay,
          delayChildren: Math.min(0.2, delay * 2),
        },
      },
    }),
    [delay]
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div variants={ITEM_VARIANTS} className={className}>
      {children}
    </motion.div>
  );
}
