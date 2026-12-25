"use client";

import { motion } from "framer-motion";

/** Lifts a demo card into place the first time it scrolls into view. Content is never hidden. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className} initial={{ y: 44, rotate: 0.6 }} whileInView={{ y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >{children}</motion.div>
  );
}
