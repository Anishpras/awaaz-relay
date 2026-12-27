import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
export const viewport = { themeColor: "#22274b" };
export const metadata: Metadata = {
  icons: { icon: "/awaaz-192.png", apple: "/awaaz-180.png" },
  appleWebApp: {
    capable: true,
    title: "Awaaz Relay",
    statusBarStyle: "default",
  },
  title: "Awaaz Relay · Your words. Your timing.",
  description:
    "Awaaz Relay helps people resting their voice after surgery answer family calls on speakerphone. Read live captions, type in 10 Indian languages or English, speak or show a reply, and review family updates with Sarvam Cowork.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
