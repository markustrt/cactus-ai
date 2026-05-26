import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { PWARegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cactus AI",
  description: "Grow your focus. Optimize your day.",
  applicationName: "Cactus AI",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Cactus AI",
  },
};

export const viewport: Viewport = {
  themeColor: "#050805",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>
        <PWARegister />
        {children}
      </body>
    </html>
  );
}
