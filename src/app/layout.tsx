import type { Metadata, Viewport } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { OfflineBanner } from "@/components/features/OfflineBanner";
import { ServiceWorkerRegister } from "@/components/features/ServiceWorkerRegister";
import "./globals.css";

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "200 800",
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#2446cc" };

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: "Belajar Inggris", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  title: {
    default: "Belajar bahasa Inggris dari dasar | English Learning App",
    template: "%s | English Learning App",
  },
  description: "Belajar bahasa Inggris dari dasar lewat percakapan, kuis, dan latihan kosakata.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body>
        <a className="skip-link" href="#konten">Lewati ke konten</a>
        <ServiceWorkerRegister />
        <OfflineBanner />
        {children}
        <footer className="site-footer">
          <div className="shell footer-inner">
            <Link prefetch={false} href="/" lang="en">English Learning App</Link>
            <Link prefetch={false} href="/courses">Katalog kursus</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
