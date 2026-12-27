import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
export const metadata: Metadata = {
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
