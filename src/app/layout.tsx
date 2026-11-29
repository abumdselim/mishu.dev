import type { Metadata, Viewport } from "next";
import {
  Inter,
  Inter_Tight,
  IBM_Plex_Mono,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { LiveContentProvider } from "@/components/live-content";
import { Toaster } from "@/components/ui/toaster";
import { StatusBarSync } from "@/components/status-bar-sync";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Mishu | A Wanderer",
  description:
    "The engineering ledger of Mishu (Abu Md Selim) — software engineer and entrepreneur building digital products and the ventures behind them. Ventures, writing and field notes from Chittagong.",
  keywords: [
    "Mishu",
    "Abu Md Selim",
    "Software Engineer",
    "Entrepreneur",
    "Full-Stack Developer",
    "Founder",
    "Portfolio",
  ],
  authors: [{ name: "Mishu" }],
  // Favicon = the pill's avatar (same identity everywhere). /favicon.ico is
  // linked by the app-dir file convention; the crisp PNG + the apple-touch icon
  // are listed explicitly — the apple icon lives under /icons/ because a zone
  // route (mishu.dev/app* -> mishu-app-worker) hijacks every path starting with
  // "app", /apple-icon.png included.
  icons: {
    icon: [{ url: "/icon.png", sizes: "256x256", type: "image/png" }],
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    title: "Mishu | A Wanderer",
    description:
      "I build digital products and the ventures behind them. Work, ventures, engineering notes and essays.",
    siteName: "Mishu",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Mishu | A Wanderer",
    description:
      "I build digital products and the ventures behind them. Work, ventures, engineering notes and essays.",
  },
  // Saved-to-home-screen launch: true transparent status bar overlaying the page
  // (content clears it via safe-area offsets on the pill / hero / menu).
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Mishu",
  },
};

/* Mobile browser chrome (status bar + address bar) blends into the page:
   viewport-fit=cover lets content reach under system UI, themeColor seeds the
   first paint with the light background — <StatusBarSync/> keeps it synced to
   the active theme afterwards. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fcfcfc",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${interTight.variable} ${inter.variable} ${plexMono.variable} font-sans antialiased bg-background text-foreground pb-[env(safe-area-inset-bottom)]`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LiveContentProvider>
            {children}
            <StatusBarSync />
            <Toaster />
          </LiveContentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
