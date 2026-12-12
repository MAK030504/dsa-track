import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "MS Club GIKI — DSA Practice League",
  description:
    "Automated NeetCode + GitHub progress tracking and leaderboard for Microsoft Club GIKI.",
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${ibmPlexMono.variable} min-h-screen font-sans antialiased`}
      >
        <SiteHeader />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">{children}</main>
        <footer className="mx-auto max-w-6xl space-y-2 border-t border-border/60 px-4 py-8 text-center text-xs text-muted-foreground">
          <p>
            Practise on NeetCode. Build your portfolio on GitHub. Compete on the
            league leaderboard.
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
              Privacy Policy
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
              Terms of Use
            </Link>
          </p>
        </footer>
      </body>
    </html>
  );
}