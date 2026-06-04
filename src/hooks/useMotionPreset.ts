import { useEffect, useState } from "react";

/**
 * Detects device capability + user preference to scale animations.
 * Returns a preset that callers can use to skip / shorten motion on
 * low-end Android devices and respect prefers-reduced-motion.
 */
export interface MotionPreset {
  reduced: boolean;
  /** multiplier for animation duration (0 = no animation) */
  scale: number;
  /** seconds */
  duration: (base?: number) => number;
  /** stagger seconds */
  stagger: (base?: number) => number;
}

function detect(): MotionPreset {
  if (typeof window === "undefined") {
    return { reduced: false, scale: 1, duration: (b = 0.5) => b, stagger: (b = 0.05) => b };
  }
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  const lowMem = (nav.deviceMemory ?? 8) <= 2;
  const lowCpu = (navigator.hardwareConcurrency ?? 8) <= 4;
  const saveData = nav.connection?.saveData === true;
  const slowNet = ["slow-2g", "2g", "3g"].includes(nav.connection?.effectiveType ?? "");
  const lowEnd = lowMem || (lowCpu && (saveData || slowNet));

  const reduced = prefersReduced || lowEnd;
  const scale = reduced ? 0 : lowCpu ? 0.6 : 1;
  return {
    reduced,
    scale,
    duration: (b = 0.5) => Math.max(0, b * scale),
    stagger: (b = 0.05) => Math.max(0, b * scale),
  };
}

export function useMotionPreset(): MotionPreset {
  const [preset, setPreset] = useState<MotionPreset>(() => detect());
  useEffect(() => {
    setPreset(detect());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setPreset(detect());
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return preset;
}
