import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  direction?: "left" | "right" | "up";
  className?: string;
}

export function Reveal({ children, delay = 0, y = 26, direction = "up", className }: RevealProps) {
  const reduce = useReducedMotion();
  const initial = direction === "left" ? { opacity: 0, x: 34 } : direction === "right" ? { opacity: 0, x: -34 } : { opacity: 0, y };
  return (
    <motion.div
      className={className}
      initial={reduce ? false : initial}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function FadeIn({ children, delay = 0, className }: RevealProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
