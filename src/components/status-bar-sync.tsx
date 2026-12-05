"use client";

import * as React from "react";
import { useTheme } from "next-themes";

/* Mobile status-bar blend: keeps <meta name="theme-color"> in lockstep with the
   ACTIVE site theme (the site is toggle-driven, not system-driven, so a static
   media-query meta would desync the moment the user flips the pill's dial).
   Values match --background exactly (oklch gray -> sRGB), so the status bar /
   browser chrome melts into the page on iOS 15+ Safari and Android Chrome. */
const BG = {
  light: "#fcfcfc", // --background light: oklch(0.99 0 0)
  dark: "#050505", // --background dark:  oklch(0.13 0 0)
} as const;

export function StatusBarSync() {
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    const color = resolvedTheme === "dark" ? BG.dark : BG.light;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", color);
  }, [resolvedTheme]);

  return null;
}
