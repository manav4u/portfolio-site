const MASCOT_POP_SRC = "/profile-pop.mp3";

let popAudio: HTMLAudioElement | null = null;

/**
 * Plays the site's subtle pop feedback when clicking Pip to dissolve/reassemble.
 * Fails silently if audio playback is blocked or unavailable.
 */
export function playMascotPopSound() {
  if (typeof window === "undefined") return;

  try {
    if (!popAudio) {
      popAudio = new Audio(MASCOT_POP_SRC);
      popAudio.preload = "auto";
      popAudio.volume = 0.35;
    }

    if (popAudio.readyState > 0) {
      popAudio.currentTime = 0;
    }
    void popAudio.play().catch(() => {});
  } catch {
    // Audio is optional feedback; mascot interactions must not depend on it.
  }
}
