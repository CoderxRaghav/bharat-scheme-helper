import type { ReactNode } from "react";
import { motion } from "motion/react";
import { AshokaWatermark } from "./AshokaWatermark";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { useMotionPreset } from "@/hooks/useMotionPreset";

export function PageShell({ children }: { children: ReactNode }) {
  const m = useMotionPreset();
  return (
    <>
      <AshokaWatermark />
      <Header />
      <motion.main
        initial={{ opacity: 0, y: m.reduced ? 0 : 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: m.duration(0.35), ease: [0.4, 0, 0.2, 1] }}
        className="min-h-[calc(100vh-4rem)]"
      >
        {children}
      </motion.main>
      <Footer />
    </>
  );
}
