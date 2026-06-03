import type { ReactNode } from "react";
import { motion } from "motion/react";
import { AshokaWatermark } from "./AshokaWatermark";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <AshokaWatermark />
      <Header />
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
        className="min-h-[calc(100vh-4rem)]"
      >
        {children}
      </motion.main>
      <Footer />
    </>
  );
}
