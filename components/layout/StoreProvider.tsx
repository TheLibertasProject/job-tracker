"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Hydrate from localStorage after mount — avoids SSR snapshot loop
    useStore.persist.rehydrate();
  }, []);

  return <>{children}</>;
}
