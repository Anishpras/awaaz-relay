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
  title: "Awaaz Relay · Call Family More",
  description:
    "Type a reply and play it beside a family speakerphone call. Try live captions and speech or hear a Hindi or Tamil sample.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
