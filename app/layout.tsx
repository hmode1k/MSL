import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "MSL — Minecraft Server List",
    template: "%s | MSL",
  },
  description:
    "Find your next Minecraft server. Explore survival, modded, PvP, minigames, Java, Bedrock, and more.",
  applicationName: "MSL",
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#10130f",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
