import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
export const metadata: Metadata = {
  title: "Awaaz Relay · Call Family More",
  description:
    "Type a reply and play it beside a family speakerphone call. Try a recorded Hindi or Tamil exchange without a microphone.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
