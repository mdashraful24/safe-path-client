"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const scriptProps =
    typeof window === "undefined" ? undefined : { type: "application/json" };

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      enableColorScheme
      disableTransitionOnChange
      storageKey="safepath-theme"
      scriptProps={scriptProps}
    >
      {children}
    </NextThemesProvider>
  );
}
