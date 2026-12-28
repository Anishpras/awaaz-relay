"use client";
import type { ReactNode } from "react";
export function ListeningRoom({ children }: { children: ReactNode }) {
  return (
    <div
      onPlayCapture={(e) => {
        for (const player of e.currentTarget.querySelectorAll("audio")) {
          if (player !== e.target && !player.paused) player.pause();
        }
      }}
    >
      {children}
    </div>
  );
}
