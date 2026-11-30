"use client";

import { usePathname } from "next/navigation";
import { m } from "motion/react";
import { SiteNavigationMenu } from "@/components/shared/site-navigation";
import { revealOnMount } from "@/lib/motion";

// Phone navigation lives in its own reserved bar. The page reserves the same space at
// its end (see pb-28 in app/layout.tsx), so the bar never sits on top of reading text.
export function BottomNav() {
  const pathname = usePathname();
  return (
    <m.div
      {...revealOnMount({ y: 10 })}
      key={pathname}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-dashed bg-background/90 px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden"
    >
      <SiteNavigationMenu />
    </m.div>
  );
}
