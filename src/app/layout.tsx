import type { Metadata, Viewport } from "next";
import { Poppins, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { LiveContentProvider } from "@/components/live-content";
import { Toaster } from "@/components/ui/toaster";
import { StatusBarSync } from "@/components/status-bar-sync";

/* Poppins everywhere — display + body. Bright, geometric, razor clear. */
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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
   first paint with the dark background — <StatusBarSync/> keeps it synced.
   The site is dark-only: the class is pinned on <html>. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050505",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${plexMono.variable} font-sans antialiased bg-background text-foreground pb-[env(safe-area-inset-bottom)]`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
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
