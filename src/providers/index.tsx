"use client";

import { ReactLenis } from "lenis/react";
import type { ReactNode } from "react";
import GoogleAuthProvider from "./google-auth.provider";
import QueryProviders from "./query.provider";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        anchors: true,
        allowNestedScroll: true,
        autoToggle: true,
        stopInertiaOnNavigate: true,
      }}
    >
      <GoogleAuthProvider>
        <QueryProviders>{children}</QueryProviders>
      </GoogleAuthProvider>
    </ReactLenis>
  );
}
