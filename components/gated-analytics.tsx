"use client";

/* Vercel Analytics, gated by the same md_ga_consent choice as GA4.
   Renders nothing until the visitor has accepted analytics on the consent
   banner; ga.js dispatches "md-consent-changed" when the choice changes. */
import { Analytics } from "@vercel/analytics/next";
import { useEffect, useState } from "react";

const KEY = "md_ga_consent";

function readConsent(): boolean {
  try {
    return localStorage.getItem(KEY) === "granted";
  } catch {
    return false;
  }
}

export function GatedAnalytics() {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    const update = () => setGranted(readConsent());
    update();
    window.addEventListener("md-consent-changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("md-consent-changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return granted ? <Analytics /> : null;
}
