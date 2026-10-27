import type { Metadata } from "next";
import {
  Inter,
  Inter_Tight,
  IBM_Plex_Mono,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";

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
  title: "Mishu — Software Engineer & Entrepreneur",
  description:
    "The engineering ledger of Mishu (Abu Md Selim) — software engineer and entrepreneur building digital products and the ventures behind them. Selected work, ventures, writing and field notes from Chittagong.",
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
  // Favicon = the pill's avatar (same identity everywhere). Generated as
  // app/icon.png (circular), app/favicon.ico (16/32/48) and app/apple-icon.png
  // — Next's file conventions emit the <link> tags automatically.
  openGraph: {
    title: "Mishu — Software Engineer & Entrepreneur",
    description:
      "I build digital products and the ventures behind them. Work, ventures, engineering notes and essays.",
    siteName: "Mishu",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Mishu — Software Engineer & Entrepreneur",
    description:
      "I build digital products and the ventures behind them. Work, ventures, engineering notes and essays.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${interTight.variable} ${inter.variable} ${plexMono.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
