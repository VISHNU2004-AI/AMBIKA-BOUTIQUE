"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

export default function ConfettiTrigger() {
  useEffect(() => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#39FF14", "#111111", "#C3B1E1", "#D6D2CA"],
      });
    } catch (e) {
      console.error(e);
    }
  }, []);

  return null;
}
