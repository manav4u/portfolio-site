"use client";

/* Clears the stored consent choice and reloads, which makes ga.js show the
   consent banner again. Referenced by the privacy policy's "Cookie settings". */
export function CookieSettingsButton() {
  return (
    <button
      type="button"
      className="underline underline-offset-4"
      onClick={() => {
        try {
          localStorage.removeItem("md_ga_consent");
        } catch {}
        window.dispatchEvent(new Event("md-consent-changed"));
        location.reload();
      }}
    >
      Cookie settings
    </button>
  );
}
