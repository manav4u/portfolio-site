"use client";

import { useEffect, useRef, useState } from "react";

/* Repo-owner avatar for the Open Source rows. The GitHub avatar CDN is a
   hot-link: when it fails (offline, rate limit, avatar-less org) the raw
   broken-image glyph used to render in the credibility section. On error,
   fall back to a local initial tile in the same frame. */
export function RepoAvatar({ owner }: { owner: string }) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  /* An avatar that errors before hydration never fires onError in React —
     catch that case by inspecting the already-settled image on mount. */
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setFailed(true);
    }
  }, []);
  const frame =
    "mt-0.5 size-8 shrink-0 rounded-md border border-border/80 bg-white p-0.5 transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105 motion-reduce:transition-none";

  if (failed) {
    return (
      <span
        aria-hidden="true"
        className={`${frame} flex items-center justify-center font-mono text-sm font-semibold text-muted-foreground`}
      >
        {owner.charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={`https://avatars.githubusercontent.com/${owner}?s=64`}
      alt=""
      width={32}
      height={32}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={frame}
    />
  );
}
