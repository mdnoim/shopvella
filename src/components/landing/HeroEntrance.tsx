"use client";

import { motion } from "framer-motion";

export function HeroEntrance({ children }: { children: React.ReactNode }) {
  return (
    <motion.div className="min-w-0" initial={{ y: 60, rotate: 2.5 }} animate={{ y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 90, damping: 17 }}>
      {children}
    </motion.div>
  );
}
